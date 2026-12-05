if @user
  json.user do
    json.username @user.username
    json.url user_path(@user)
    json.moderator @user.is_moderator?
    json.show_avatars @user.show_avatars?
    json.show_story_previews @user.show_story_previews?
  end
else
  json.user nil
end

json.login_url login_path
json.time_zone Time.zone.tzinfo.identifier
json.show_hidden action_name == "hidden"
json.last_read_at @last_read_timestamp&.iso8601
json.csrf_token protect_against_forgery? ? form_authenticity_token : nil
json.story_flag_reasons Vote::STORY_REASONS
json.above story_list_slot(@above)
json.below story_list_slot(@below)

json.pagination do
  json.page @page
  json.prev_url (@page && @page > 1) ? story_list_page_path(@page - 1) : nil
  json.next_url @show_more ? story_list_page_path((@page || 1) + 1) : nil
end

json.stories @stories do |story|
  user = story.user
  editable = story.is_editable_by_user?(@user)
  json.short_id story.short_id
  json.title story.title
  json.url story.url.presence
  json.comments_url Routes.title_path(story)
  json.created_at story.created_at&.iso8601
  json.score story.score
  json.flags story.flags
  json.comments_count story.comments_count.to_i
  json.stories_count story.stories_count.to_i
  json.current_vote story.current_vote
  json.current_vote_reason story.current_vote_reason
  json.description story.description
  json.description_text story.description_or_story_text
  json.user_is_author story.user_is_author?
  json.deleted story.is_deleted?
  json.moderated story.is_moderated?
  json.merged story.merged?
  json.gone story.is_gone?
  json.hidden story.is_hidden_by_cur_user
  json.saved story.is_saved_by_cur_user
  json.previewing story.previewing.present?
  json.can_be_seen story.can_be_seen_by_user?(@user)
  json.can_edit editable
  json.can_suggest story.can_have_suggestions_from_user?(@user)
  json.can_flag @user&.can_flag?(story) || false
  json.has_suggestions((editable || @user&.is_moderator?) && story.has_suggestions?)
  json.send_referrer story.send_referrer?
  json.edit_url edit_story_path(story.short_id)
  json.mod_edit_url edit_mod_story_path(story.short_id)
  json.suggest_url new_story_suggestion_path(story.short_id)
  json.hide_url story_hide_path(story.short_id)
  json.unhide_url story_unhide_path(story.short_id)
  json.save_url story_save_path(story.short_id)
  json.unsave_url story_unsave_path(story.short_id)

  json.user do
    json.username user.username
    json.url user_path(user)
    json.active user.is_active?
    json.new user.is_new?
    json.invited_by_viewer @user.present? && user.recently_invited_by?(@user)
    json.avatar_url user.avatar_path(16)
    json.avatar_2x_url user.avatar_path(32)
  end

  json.tags story.tags do |tag|
    json.tag tag.tag
    json.description tag.description
    json.media tag.is_media?
    json.filtered filtered_tags.include?(tag)
    json.url tag_path(tag)
  end

  if story.origin.present?
    json.origin do
      json.identifier story.origin.identifier
      json.url origin_path(story.origin)
    end
  else
    json.origin nil
  end

  if story.domain.present?
    json.domain do
      json.domain story.domain.domain
      json.url domain_path(story.domain)
    end
  else
    json.domain nil
  end
end
