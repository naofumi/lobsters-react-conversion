module StoryListDetailHelper
  def story_list_detail_tag(story)
    props = story_list_detail_props(story)
    inner = ReactRenderer.render_story_list_detail(props).html_safe
    li = content_tag(
      :li,
      inner,
      {id: "story_#{story.short_id}", class: props[:className], data: {shortid: story.short_id}},
      false
    )
    # escape: false so quotes stay quotes. json_escape still turns "<" into
    # "\u003c", which keeps a title from closing the script tag.
    script = content_tag(
      :script,
      json_escape(props.to_json),
      {type: "application/json", class: "story-list-detail-props", nonce: content_security_policy_nonce.presence}.compact,
      false
    )
    li + script
  end

  def story_list_detail_props(story)
    previewing = story.previewing.present?
    seen = story.can_be_seen_by_user?(@user)
    byline = {
      avatar: story_list_detail_avatar(story.user),
      authorPrefix: story.user_is_author? ? " authored by " : " via ",
      user: story_list_detail_user(story),
      youInvited: @user.present? && story.user.recently_invited_by?(@user),
      previewing: previewing,
      time: previewing ? nil : story_list_detail_time(story.created_at)
    }
    unless previewing
      byline.merge!(story_list_detail_actions(story))
    end

    {
      shortId: story.short_id,
      className: story_list_detail_classes(story),
      score: {
        text: story.show_score_to_user?(@user) ? story.score.to_s : "~",
        href: @user ? "" : login_path
      },
      title: seen ? story_list_detail_title(story) : nil,
      removedBy: story_list_detail_removed_by(story),
      merge: story_list_detail_merge(story),
      descriptionPresent: story_list_detail_description(story),
      showMeta: seen,
      tags: seen ? story.tags.map { |tag| story_list_detail_tag_props(tag) } : [],
      domain: seen ? story_list_detail_domain(story) : nil,
      preview: story_list_detail_preview(story, seen),
      byline: byline,
      mobileComments: story_list_detail_mobile_comments(story),
      csrfToken: story_list_detail_csrf(byline)
    }
  end

  private

  def story_list_detail_classes(story)
    classes = ["story"]
    classes << "upvoted" if story.current_upvoted?
    classes << "flagged" if story.current_flagged?
    classes << story.negativity_class if story.negativity_class.present?
    classes << "hidden" if story.is_hidden_by_cur_user
    classes << "saved" if story.is_saved_by_cur_user
    classes << "deleted" if story.is_deleted?
    classes.join(" ")
  end

  def story_list_detail_title(story)
    {
      href: Routes.url_or_comments_path(story),
      rel: story.send_referrer? ? "ugc " : "ugc noreferrer",
      text: story.title
    }
  end

  def story_list_detail_removed_by(story)
    return unless story.is_gone?

    story.is_moderated? ? "moderator" : "submitter"
  end

  def story_list_detail_merge(story)
    if story.stories_count.to_i > 0
      count = story.stories_count.to_i + 1
      {text: count.to_s, label: "#{count} stories merged"}
    elsif story.merged?
      {text: "merged", label: nil}
    end
  end

  def story_list_detail_description(story)
    return if story.markeddown_description.blank?

    {
      ariaLabel: "Description text for: #{story.title}",
      title: truncate(story.description.to_s, length: 500).to_s,
      href: Routes.title_path(story)
    }
  end

  def story_list_detail_domain(story)
    if story.origin.present?
      {text: story.origin.identifier, href: origin_path(story.origin)}
    elsif story.domain.present?
      {text: story.domain.domain, href: domain_path(story.domain)}
    end
  end

  def story_list_detail_preview(story, seen)
    return unless seen && @user&.show_story_previews?

    story.description_or_story_text.presence
  end

  def story_list_detail_avatar(user)
    return if @user && !@user.show_avatars?

    src = user.avatar_path(16)
    src2x = user.avatar_path(32)
    {href: user_path(user), src: src, srcSet: "#{src} 1x, #{src2x} 2x"}
  end

  def story_list_detail_user(story)
    user = story.user
    classes = ["u-author", "h-card"]
    classes << "user_is_author" if story.user_is_author?
    aria = nil
    unless user.is_active?
      classes << "inactive_user"
      aria = "#{user.username} - Inactive user"
    end
    if user.is_new?
      classes << "new_user"
      aria = "#{user.username} - New user"
    end
    {username: user.username, href: user_path(user), className: classes.join(" "), ariaLabel: aria}
  end

  def story_list_detail_time(time)
    at = time.strftime("%F %T")
    {
      text: @user ? how_long_ago(time) : at,
      title: at,
      datetime: at,
      unix: time.to_i
    }
  end

  def story_list_detail_actions(story)
    needs_suggestion_class = story.is_editable_by_user?(@user) || @user&.is_moderator?
    suggestion_class = (needs_suggestion_class && story.has_suggestions?) ? "story_has_suggestions" : nil
    actions = {
      edit: nil,
      modEdit: nil,
      suggest: nil,
      flag: nil,
      hide: nil,
      save: nil,
      caches: nil,
      comments: story_list_detail_comments(story)
    }
    if story.is_editable_by_user?(@user)
      actions[:edit] = {href: edit_story_path(story.short_id), className: suggestion_class}
    end
    if @user&.is_moderator?
      actions[:modEdit] = {href: edit_mod_story_path(story.short_id), className: suggestion_class}
    end
    if story.can_have_suggestions_from_user?(@user)
      actions[:suggest] = {href: new_story_suggestion_path(story.short_id)}
    end
    if !story.is_gone? && @user
      if story.current_flagged?
        reason = Vote::STORY_REASONS[story.current_vote_reason].to_s.downcase
        actions[:flag] = {mode: "unflag", text: "unflag (#{reason})"}
      elsif @user.can_flag?(story)
        actions[:flag] = {mode: "flag", text: "flag"}
      end
      hidden = story.is_hidden_by_cur_user
      saved = story.is_saved_by_cur_user
      actions[:hide] = {
        action: hidden ? story_unhide_path(story.short_id) : story_hide_path(story.short_id),
        label: hidden ? "unhide" : "hide"
      }
      actions[:save] = {
        action: saved ? story_unsave_path(story.short_id) : story_save_path(story.short_id),
        label: saved ? "unsave" : "save"
      }
    end
    if story.url.present? && (!story.is_gone? || @user.try(:is_moderator?))
      actions[:caches] = {archiveUrl: story.archiveorg_url, ghostUrl: story.ghost_url}
    end
    actions
  end

  def story_list_detail_comments(story)
    return unless !story.is_gone? || @user.try(:is_moderator?)

    count = story.comments_count
    text = if count == 0
      "no comments"
    else
      "#{count} #{"comment".pluralize(count)}"
    end
    {href: Routes.title_path(story), text: text}
  end

  def story_list_detail_mobile_comments(story)
    count = story.comments_count.to_i
    class_name = if count == 0
      "mobile_comments zero"
    else
      "mobile_comments"
    end
    {href: Routes.title_path(story), count: count, className: class_name}
  end

  def story_list_detail_csrf(byline)
    return unless byline[:hide] || byline[:save]
    return unless protect_against_forgery?

    form_authenticity_token
  end

  def story_list_detail_tag_props(tag)
    classes = [tag.css_class]
    classes << "filtered" if filtered_tags.include?(tag)
    {
      name: tag.tag,
      href: tag_path(tag),
      className: classes.join(" "),
      title: tag.description.presence,
      ariaLabel: "Tag #{tag.tag}"
    }
  end
end
