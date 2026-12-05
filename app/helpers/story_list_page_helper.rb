module StoryListPageHelper
  # Header links stay in the layout. These partials only fill that content_for.
  def story_list_header
    case action_name
    when "active", "newest", "recent", "top"
      render "stories/subnav"
    when "hidden", "saved", "upvoted"
      render "saved/subnav"
    end
  end

  def story_list_page
    raw_json = story_list_json
    payload = JSON.parse(raw_json)
    page_html = ReactRenderer.render_component("StoryListPage", payload).html_safe
    {
      page: content_tag(:div, page_html, id: "story-list-page"),
      script: content_tag(
        :script,
        json_escape(raw_json),
        {type: "application/json", id: "story-list-payload", nonce: content_security_policy_nonce.presence}.compact,
        false
      )
    }
  end

  def story_list_json
    formats = lookup_context.formats.dup
    lookup_context.formats = [:json]
    render(partial: "home/story_list")
  ensure
    lookup_context.formats = formats
  end

  # Domain data for the chunks home#index used to render above and below the list.
  def story_list_slot(slot)
    return if slot.blank?

    spec = slot.is_a?(String) ? {partial: slot} : slot
    locals = spec[:locals] || {}
    case spec[:partial]
    when "stories/subnav"
      {kind: "stories_subnav"}
    when "saved/subnav"
      {kind: "saved_subnav"}
    when "active"
      {kind: "active"}
    when "newest_by_user"
      user = locals[:newest_by_user]
      {kind: "newest_by_user", user: {username: user.username, url: user_path(user)}}
    when "category"
      {kind: "categories", categories: locals[:categories].map { |category|
        {category: category.category, url: category_path(category)}
      }}
    when "single_tag"
      {kind: "single_tag", tag: story_list_tag(locals[:tag]), related: locals[:related].map { |tag| story_list_tag(tag) }}
    when "multi_tag"
      {kind: "multi_tag", tags: locals[:tags].map { |tag| story_list_tag(tag) }}
    when "tags/multi_tag_tip"
      {kind: "multi_tag_tip"}
    when "for_domain"
      story_list_domain_slot(locals[:domain])
    when "for_origin"
      story_list_origin_slot(locals[:origin])
    when "recent"
      {kind: "recent"}
    when "home/top"
      {kind: "top", units: IntervalHelper::TIME_INTERVALS.map { |key, name| {key: key, name: name} }}
    end
  end

  def story_list_tag(tag)
    {
      tag: tag.tag,
      description: tag.description,
      url: tag_path(tag),
      media: tag.is_media?,
      filtered: filtered_tags.include?(tag),
      hotness_mod: tag.hotness_mod.to_f,
      quorum: tag.quorum,
      privileged: tag.privileged,
      permit_by_new_users: tag.permit_by_new_users
    }
  end

  def story_list_domain_slot(domain)
    {
      kind: "domain",
      domain: domain.domain,
      stories_count: domain.stories_count,
      submitters_count: domain.n_submitters,
      origins_count: domain.origins.count,
      origins_url: domain_origins_path(domain),
      edit_url: @user&.is_moderator? ? edit_mod_domain_path(domain) : nil,
      banned_at: domain.banned? ? domain.banned_at&.iso8601 : nil,
      banned_reason: domain.banned? ? domain.banned_reason : nil,
      banned_by: story_list_banner(domain)
    }
  end

  def story_list_origin_slot(origin)
    {
      kind: "origin",
      identifier: origin.identifier,
      domain: {domain: origin.domain.domain, url: domain_path(origin.domain)},
      stories_count: origin.stories_count,
      submitters_count: origin.n_submitters,
      edit_url: @user&.is_moderator? ? edit_mod_origin_path(origin) : nil,
      banned_at: origin.banned? ? origin.banned_at&.iso8601 : nil,
      banned_reason: origin.banned? ? origin.banned_reason : nil,
      banned_by: story_list_banner(origin)
    }
  end

  def story_list_banner(record)
    return unless record.banned? && record.banned_by_user

    {username: record.banned_by_user.username, url: user_path(record.banned_by_user)}
  end

  # Same urls the story-list template used to build for the pager.
  def story_list_page_path(page_num)
    if @root_path
      "/page/#{page_num}"
    else
      options = {controller: controller_name, action: action_name, page: page_num}
      options.merge!(@next_page_params) if @next_page_params
      url_for(options)
    end
  end
end
