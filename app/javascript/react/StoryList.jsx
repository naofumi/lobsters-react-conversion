// Story list page (home#index and the actions that render it).
// Class names match the previous ERB so the stylesheets and user.js keep working.
// h-entry, u-url, and h-card are for webmentions.
// The " via " / " authored by " spans are leaf elements so negative-score CSS can dim them.

function Divider() {
  return <span aria-hidden="true"> | </span>;
}

function present(value) {
  return typeof value === "string" && value.trim() !== "";
}

function truncate(text, length) {
  if (text.length <= length) return text;
  return `${text.slice(0, length - 3)}...`;
}

function negativityClass(score, flags) {
  const neg = (score || 0) - (flags || 0);
  if (neg <= -5) return "negative_5";
  if (neg <= -3) return "negative_3";
  if (neg <= -1) return "negative_1";
  return "";
}

function howLongAgo(iso) {
  const secs = Math.floor((Date.now() - Date.parse(iso)) / 1000);
  if (secs <= 5) return "just now";
  if (secs < 60) return "less than a minute ago";
  if (secs < 60 * 60) {
    const mins = Math.floor(secs / 60);
    return `${mins} ${mins === 1 ? "minute" : "minutes"} ago`;
  }
  if (secs < 60 * 60 * 48) {
    const hours = Math.floor(secs / 60 / 60);
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }
  if (secs < 60 * 60 * 24 * 30) {
    const days = Math.floor(secs / 60 / 60 / 24);
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }
  if (secs < 60 * 60 * 24 * 365) {
    const months = Math.floor(secs / 60 / 60 / 24 / 30);
    return `${months} ${months === 1 ? "month" : "months"} ago`;
  }
  const years = Math.floor(secs / 60 / 60 / 24 / 365);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

function absoluteTime(iso, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type) => parts.find((part) => part.type === type).value;
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")} ${hour}:${get("minute")}:${get("second")}`;
}

function commentsLabel(count) {
  if (count === 0) return "no comments";
  return `${count} ${count === 1 ? "comment" : "comments"}`;
}

function tagClassName(tag) {
  const classes = ["tag", `tag_${tag.tag}`];
  if (tag.media) classes.push("tag_is_media");
  if (tag.filtered) classes.push("filtered");
  return classes.join(" ");
}

function storyClassName(story) {
  return [
    "story",
    story.current_vote === 1 && "upvoted",
    story.current_vote === -1 && "flagged",
    negativityClass(story.score, story.flags),
    story.hidden && "hidden",
    story.saved && "saved",
    story.deleted && "deleted",
  ].filter(Boolean).join(" ");
}

function userLink(story) {
  const user = story.user;
  const classes = ["u-author", "h-card"];
  let ariaLabel;
  if (story.user_is_author) classes.push("user_is_author");
  if (!user.active) {
    classes.push("inactive_user");
    ariaLabel = `${user.username} - Inactive user`;
  }
  if (user.new) {
    classes.push("new_user");
    ariaLabel = `${user.username} - New user`;
  }
  return { className: classes.join(" "), ariaLabel };
}

function ActionForm({ className, action, label, csrfToken }) {
  return (
    <form className={className} action={action} acceptCharset="UTF-8" method="post">
      {csrfToken ? (
        <input type="hidden" name="authenticity_token" defaultValue={csrfToken} autoComplete="off" />
      ) : null}
      <input
        type="submit"
        name="commit"
        defaultValue={label}
        className="btn-link"
        data-disable-with={label}
      />
    </form>
  );
}

function StoryRow({ story, currentUser, loginUrl, timeZone, csrfToken, flagReasons }) {
  const user = story.user;
  const link = userLink(story);
  const loggedIn = !!currentUser;
  const moderator = !!currentUser?.moderator;
  const showScore = moderator || story.current_vote !== -1;
  const suggestionClass = story.has_suggestions ? "story_has_suggestions" : undefined;
  const actions = !story.previewing;
  const showRemoved = story.gone;
  const removedBy = story.moderated ? "moderator" : "submitter";
  const stamp = story.created_at ? absoluteTime(story.created_at, timeZone) : "";
  const unix = story.created_at ? Math.floor(Date.parse(story.created_at) / 1000) : "";
  const reasonName = (flagReasons[story.current_vote_reason] || "").toLowerCase();

  return (
    <li id={`story_${story.short_id}`} data-shortid={story.short_id} className={storyClassName(story)}>
      <div className="story_liner h-entry">
        <div className="voters">
          <a className="upvoter" href={loggedIn ? "" : loginUrl}>
            {showScore ? String(story.score) : "~"}
          </a>
        </div>
        <div className="details">
          <h2 className="link h-cite u-repost-of">
            {story.can_be_seen ? (
              <a
                className="u-url"
                href={story.url || story.comments_url}
                rel={story.send_referrer ? "ugc " : "ugc noreferrer"}
              >
                {story.title}
              </a>
            ) : null}
            {story.can_be_seen && showRemoved ? " " : null}
            {showRemoved ? `[Story removed by ${removedBy}]` : null}
          </h2>
          {story.stories_count > 0 ? (
            <span className="merge" role="img" aria-label={`${story.stories_count + 1} stories merged`}>
              {story.stories_count + 1}
            </span>
          ) : story.merged ? (
            <span className="merge">merged</span>
          ) : null}
          {present(story.description) ? (
            <a
              aria-label={`Description text for: ${story.title}`}
              className="description_present"
              title={truncate(story.description, 500)}
              href={story.comments_url}
            >
              {"\u2636"}
            </a>
          ) : null}
          {story.can_be_seen ? (
            <>
              <ul className="tags" aria-label="Tags">
                {story.tags.map((tag) => (
                  <li key={tag.url}>
                    <a
                      aria-label={`Tag ${tag.tag}`}
                      className={tagClassName(tag)}
                      title={tag.description || undefined}
                      href={tag.url}
                    >
                      {tag.tag}
                    </a>
                  </li>
                ))}
              </ul>
              {story.origin ? (
                <a className="domain" href={story.origin.url}>{story.origin.identifier}</a>
              ) : story.domain ? (
                <a className="domain" href={story.domain.url}>{story.domain.domain}</a>
              ) : null}
            </>
          ) : null}
          {story.can_be_seen && currentUser?.show_story_previews && present(story.description_text) ? (
            <details className="story_content">
              <summary>{story.description_text}</summary>
            </details>
          ) : null}
          <div className="byline">
            {(currentUser ? currentUser.show_avatars : true) ? (
              <a tabIndex="-1" aria-hidden="true" href={user.url}>
                <img
                  srcSet={`${user.avatar_url} 1x, ${user.avatar_2x_url} 2x`}
                  className="avatar"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  src={user.avatar_url}
                  width="16"
                  height="16"
                />
              </a>
            ) : null}
            <span>{story.user_is_author ? " authored by " : " via "}</span>
            {" "}
            <a className={link.className} href={user.url} aria-label={link.ariaLabel}>
              {user.username}
            </a>
            {" "}
            {user.invited_by_viewer ? <span className="you_invited">(you invited)</span> : null}
            {story.previewing ? <span> just now </span> : null}
            {story.created_at && !story.previewing ? (
              <>
                {" "}
                <time title={stamp} dateTime={stamp} data-at-unix={unix} suppressHydrationWarning>
                  {loggedIn ? howLongAgo(story.created_at) : stamp}
                </time>
              </>
            ) : null}
            {actions && story.can_edit ? (
              <>
                <Divider />
                <a href={story.edit_url} className={suggestionClass}>edit</a>
              </>
            ) : null}
            {actions && moderator ? (
              <>
                <Divider />
                <a href={story.mod_edit_url} className={suggestionClass}>mod edit</a>
              </>
            ) : null}
            {actions && story.can_suggest ? (
              <>
                <Divider />
                <a className="suggester" href={story.suggest_url}>suggest</a>
              </>
            ) : null}
            {actions && !story.gone && loggedIn && story.current_vote === -1 ? (
              <>
                <Divider />
                <a className="flagger">unflag ({reasonName})</a>
              </>
            ) : null}
            {actions && !story.gone && loggedIn && story.current_vote !== -1 && story.can_flag ? (
              <>
                <Divider />
                <span className="dropdown_parent">
                  <a className="flagger">flag</a>
                </span>
              </>
            ) : null}
            {actions && !story.gone && loggedIn ? (
              <>
                <Divider />
                <ActionForm
                  className="hider"
                  action={story.hidden ? story.unhide_url : story.hide_url}
                  label={story.hidden ? "unhide" : "hide"}
                  csrfToken={csrfToken}
                />
                <Divider />
                <ActionForm
                  className="saver"
                  action={story.saved ? story.unsave_url : story.save_url}
                  label={story.saved ? "unsave" : "save"}
                  csrfToken={csrfToken}
                />
              </>
            ) : null}
            {actions && story.url && (!story.gone || moderator) ? (
              <>
                <Divider />
                <details className="caches" name="caches">
                  <summary>caches</summary>
                  <ul>
                    <li><a href={`https://web.archive.org/web/3/${encodeURIComponent(story.url)}`}>Archive.org</a></li>
                    <li><a href={`https://ghostarchive.org/search?term=${encodeURIComponent(story.url)}`}>Ghostarchive</a></li>
                  </ul>
                </details>
              </>
            ) : null}
            {actions && (!story.gone || moderator) ? (
              <span className="comments_label">
                <Divider />
                <a href={story.comments_url}>{commentsLabel(story.comments_count)}</a>
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <a
        href={story.comments_url}
        className={story.comments_count === 0 ? "mobile_comments zero" : "mobile_comments"}
      >
        <span>{story.comments_count}</span>
      </a>
    </li>
  );
}

export function StoryList({ stories, last_read_at, show_hidden, user, login_url, time_zone, csrf_token, story_flag_reasons }) {
  const cutoff = last_read_at ? Date.parse(last_read_at) : null;
  let split = false;
  const items = [];
  for (const story of stories) {
    if (!split && cutoff != null && cutoff > Date.parse(story.created_at)) {
      split = true;
      items.push(<div key="last-read" className="last_read_newest">Last Read</div>);
    }
    items.push(
      <StoryRow
        key={story.short_id}
        story={story}
        currentUser={user}
        loginUrl={login_url}
        timeZone={time_zone}
        csrfToken={csrf_token}
        flagReasons={story_flag_reasons}
      />
    );
  }

  return <ol className={show_hidden ? "stories list show_hidden" : "stories list"}>{items}</ol>;
}

function countPhrase(count, singular) {
  const formatted = Number(count).toLocaleString("en-US");
  return `${formatted} ${Number(count) === 1 ? singular : `${singular}s`}`;
}

function TagAnchor({ tag }) {
  return (
    <a aria-label={`Tag ${tag.tag}`} className={tagClassName(tag)} title={tag.description || undefined} href={tag.url}>
      {tag.tag}
    </a>
  );
}

function BannedNote({ record, currentUser, timeZone }) {
  if (!record.banned_at) return null;
  const stamp = absoluteTime(record.banned_at, timeZone);
  const unix = Math.floor(Date.parse(record.banned_at) / 1000);
  return (
    <p>
      Banned{" "}
      <time title={stamp} dateTime={stamp} data-at-unix={unix} suppressHydrationWarning>
        {currentUser ? howLongAgo(record.banned_at) : stamp}
      </time>
      {record.banned_by ? (
        <> by <a href={record.banned_by.url}>{record.banned_by.username}</a>: <em>{record.banned_reason}</em></>
      ) : null}
    </p>
  );
}

function StoryListChrome({ slot, currentUser, timeZone }) {
  if (!slot || slot.kind === "stories_subnav" || slot.kind === "saved_subnav") return null;
  switch (slot.kind) {
    case "active":
      return <p className="hint">Stories sorted by last comment to foster active discussions</p>;
    case "newest_by_user":
      return <p>Newest stories submitted by <a href={slot.user.url}>{slot.user.username}</a>.</p>;
    case "categories":
      return (
        <div className="box">
          Stories with <a href="/tags">tags</a> in the{" "}
          {slot.categories.map((category) => (
            <a key={category.url} href={category.url}>{category.category}</a>
          ))}
          {" "}{slot.categories.length === 1 ? "category" : "categories"}
          {slot.categories.length === 1 ? (
            <p className="hint">Tip: read stories across multiple categories with <code>/categories/foo,bar</code></p>
          ) : null}
        </div>
      );
    case "single_tag": {
      const tag = slot.tag;
      return (
        <div className="box">
          <p>
            Stories <a href={`/tags#${tag.tag}`}>tagged</a> as <TagAnchor tag={tag} /> {tag.description}
            <br />
            {tag.hotness_mod !== 0 ? (
              <>Hotness modifier {tag.hotness_mod} ({tag.hotness_mod > 0 ? "raises" : "lowers"} {"a story's rank"}). </>
            ) : null}
            It takes {tag.quorum} user suggestions to add or remove this tag.
            {tag.privileged ? " Only mods can use this tag." : null}
            {!tag.privileged && !tag.permit_by_new_users ? (
              <> Tag is <a href="/about#new-user-tags">not permitted</a> on stories submitted by new users.</>
            ) : null}
          </p>
          {tag.filtered ? (
            <>
              You have <a href="/filters">filtered</a> this tag.
              Links to tagged stories and their comments will not be shown elsewhere on the site for you.
            </>
          ) : null}
          {slot.related?.length > 0 ? (
            <p>Most often also tagged with {slot.related.map((related) => <TagAnchor key={related.url} tag={related} />)}</p>
          ) : null}
        </div>
      );
    }
    case "multi_tag": {
      const filtered = slot.tags.filter((tag) => tag.filtered).length;
      return (
        <div className="box">
          Stories <a href="/tags">tagged</a> as<br />
          {slot.tags.map((tag) => (
            <span key={tag.url}><TagAnchor tag={tag} /> {tag.description}<br /></span>
          ))}
          {filtered > 0 ? (
            <>
              You have <a href="/filters">filtered</a> {filtered > 1 ? "some" : "one"} of these tags.
              Links to tagged stories and their comments will not be shown elsewhere on the site for you.
            </>
          ) : null}
        </div>
      );
    }
    case "domain":
      return (
        <>
          <p>
            {slot.domain}: {countPhrase(slot.stories_count, "story")} from {countPhrase(slot.submitters_count, "submitter")}
            {slot.origins_count > 0 ? <> with <a href={slot.origins_url}>{Number(slot.origins_count).toLocaleString("en-US")} origins</a></> : null}
            {slot.edit_url ? <> <a href={slot.edit_url}>Edit</a></> : null}
          </p>
          <BannedNote record={slot} currentUser={currentUser} timeZone={timeZone} />
        </>
      );
    case "origin":
      return (
        <>
          <p>
            {slot.identifier} (part of <a href={slot.domain.url}>{slot.domain.domain}</a>): {countPhrase(slot.stories_count, "story")} from {countPhrase(slot.submitters_count, "submitter")}
            {slot.edit_url ? <> <a href={slot.edit_url}>Edit</a></> : null}
          </p>
          <BannedNote record={slot} currentUser={currentUser} timeZone={timeZone} />
        </>
      );
    case "recent":
      return <p className="hint">The <a href="/newest">newest</a> stories that have not yet reached the front page.</p>;
    case "multi_tag_tip":
      return <p className="hint">Tip: read stories across multiple tags with <code>/t/tag1,tag2</code></p>;
    case "top":
      return (
        <p className="hint">
          You can edit the URL to change the time period like <tt>/5d</tt> or <tt>/2y</tt>; known units are: {slot.units.map((unit, index) => (
            <span key={unit.key}>{index > 0 ? ", " : null}<b>{unit.key}</b>{unit.name.slice(1).toLowerCase()}</span>
          ))}.
        </p>
      );
    default:
      return null;
  }
}

export function StoryListPage(props) {
  return (
    <>
      <StoryListChrome slot={props.above} currentUser={props.user} timeZone={props.time_zone} />
      <StoryList {...props} />
      <StoryListChrome slot={props.below} currentUser={props.user} timeZone={props.time_zone} />
      <StoryListPagination pagination={props.pagination} />
    </>
  );
}

export function StoryListPagination({ pagination }) {
  const prevUrl = pagination?.prev_url;
  const nextUrl = pagination?.next_url;
  return (
    <nav className="morelink">
      {prevUrl ? <a href={prevUrl} rel="prev">Page {pagination.page - 1}</a> : null}
      {prevUrl && nextUrl ? <span aria-hidden="true"> | </span> : null}
      {nextUrl ? <a href={nextUrl} rel="next">Page {pagination.page + 1}</a> : null}
    </nav>
  );
}
