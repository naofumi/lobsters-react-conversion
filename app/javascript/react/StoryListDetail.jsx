// Story row for lists. Class names match the previous ERB partial so the
// existing stylesheets and app/javascript/user.js keep working.
// h-entry, u-url, and h-card are for webmentions.
// The " via " / " authored by " spans are leaf elements on purpose: the
// negative-score CSS dims elements that do not contain other elements.

function Divider() {
  return <span aria-hidden="true"> | </span>;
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

export function StoryListDetail(props) {
  const byline = props.byline;

  // The <li> is the hydrate container, written by Rails. This component fills it.
  // user.js toggles classes on that <li>, so React must not own the element.
  return (
    <>
      <div className="story_liner h-entry">
        <div className="voters">
          <a className="upvoter" href={props.score.href}>{props.score.text}</a>
        </div>
        <div className="details">
          <h2 className="link h-cite u-repost-of">
            {props.title ? (
              <a className="u-url" href={props.title.href} rel={props.title.rel}>{props.title.text}</a>
            ) : null}
            {props.title && props.removedBy ? " " : null}
            {props.removedBy ? `[Story removed by ${props.removedBy}]` : null}
          </h2>
          {props.merge ? (
            props.merge.label ? (
              <span className="merge" role="img" aria-label={props.merge.label}>{props.merge.text}</span>
            ) : (
              <span className="merge">{props.merge.text}</span>
            )
          ) : null}
          {props.descriptionPresent ? (
            <a
              aria-label={props.descriptionPresent.ariaLabel}
              className="description_present"
              title={props.descriptionPresent.title}
              href={props.descriptionPresent.href}
            >
              {"\u2636"}
            </a>
          ) : null}
          {props.showMeta ? (
            <>
              <ul className="tags" aria-label="Tags">
                {props.tags.map((tag) => (
                  <li key={tag.href}>
                    <a
                      aria-label={tag.ariaLabel}
                      className={tag.className}
                      title={tag.title || undefined}
                      href={tag.href}
                    >
                      {tag.name}
                    </a>
                  </li>
                ))}
              </ul>
              {props.domain ? (
                <a className="domain" href={props.domain.href}>{props.domain.text}</a>
              ) : null}
            </>
          ) : null}
          {props.preview != null ? (
            <details className="story_content">
              <summary>{props.preview}</summary>
            </details>
          ) : null}
          <div className="byline">
            {byline.avatar ? (
              <a tabIndex="-1" aria-hidden="true" href={byline.avatar.href}>
                <img
                  srcSet={byline.avatar.srcSet}
                  className="avatar"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  src={byline.avatar.src}
                  width="16"
                  height="16"
                />
              </a>
            ) : null}
            <span>{byline.authorPrefix}</span>
            {" "}
            <a
              className={byline.user.className}
              href={byline.user.href}
              aria-label={byline.user.ariaLabel || undefined}
            >
              {byline.user.username}
            </a>
            {" "}
            {byline.youInvited ? <span className="you_invited">(you invited)</span> : null}
            {byline.previewing ? <span> just now </span> : null}
            {byline.time ? (
              <time
                title={byline.time.title}
                dateTime={byline.time.datetime}
                data-at-unix={byline.time.unix}
                suppressHydrationWarning
              >
                {byline.time.text}
              </time>
            ) : null}
            {byline.edit ? (
              <>
                <Divider />
                <a href={byline.edit.href} className={byline.edit.className || undefined}>edit</a>
              </>
            ) : null}
            {byline.modEdit ? (
              <>
                <Divider />
                <a href={byline.modEdit.href} className={byline.modEdit.className || undefined}>mod edit</a>
              </>
            ) : null}
            {byline.suggest ? (
              <>
                <Divider />
                <a className="suggester" href={byline.suggest.href}>suggest</a>
              </>
            ) : null}
            {byline.flag?.mode === "unflag" ? (
              <>
                <Divider />
                <a className="flagger">{byline.flag.text}</a>
              </>
            ) : null}
            {byline.flag?.mode === "flag" ? (
              <>
                <Divider />
                <span className="dropdown_parent">
                  <a className="flagger">{byline.flag.text}</a>
                </span>
              </>
            ) : null}
            {byline.hide ? (
              <>
                <Divider />
                <ActionForm
                  className="hider"
                  action={byline.hide.action}
                  label={byline.hide.label}
                  csrfToken={props.csrfToken}
                />
              </>
            ) : null}
            {byline.save ? (
              <>
                <Divider />
                <ActionForm
                  className="saver"
                  action={byline.save.action}
                  label={byline.save.label}
                  csrfToken={props.csrfToken}
                />
              </>
            ) : null}
            {byline.caches ? (
              <>
                <Divider />
                <details className="caches" name="caches">
                  <summary>caches</summary>
                  <ul>
                    <li><a href={byline.caches.archiveUrl}>Archive.org</a></li>
                    <li><a href={byline.caches.ghostUrl}>Ghostarchive</a></li>
                  </ul>
                </details>
              </>
            ) : null}
            {byline.comments ? (
              <span className="comments_label">
                <Divider />
                <a href={byline.comments.href}>{byline.comments.text}</a>
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <a href={props.mobileComments.href} className={props.mobileComments.className}>
        <span>{props.mobileComments.count}</span>
      </a>
    </>
  );
}
