require "rails_helper"

describe "react bundle", type: :request do
  it "serves the compiled bundle beside the importmap" do
    get "/"

    expect(response).to be_successful
    expect(response.body).to include('id="react-proof"')
    expect(response.body).to include("/assets/react-")
    expect(response.body).to include('type="importmap"')
    expect(response.body).to include('import "user"')
  end

  it "renders the story list page from the JBuilder payload" do
    story = create(:story, title: "React row title")

    get "/"

    expect(response).to be_successful
    expect(response.body).to include("React row title")
    expect(response.body).to include(%(id="story_#{story.short_id}"))
    expect(response.body).to include('id="story-list-payload"')
    expect(response.body).to include('id="story-list-page"')
    expect(response.body).to include('class="upvoter"')
  end

  it "replaces the story collection JSON with the page payload" do
    story = create(:story, title: "Json payload title")

    get "/hottest"

    expect(response).to be_successful
    payload = JSON.parse(response.body)
    expect(payload.keys).to include("user", "stories", "pagination", "above", "below")
    expect(payload["stories"].map { |row| row["title"] }).to include(story.title)
    expect(payload["stories"].first.keys).to include(
      "short_id", "title", "url", "score", "flags", "comments_count", "created_at", "user", "tags"
    )
    expect(payload["pagination"]).to include("page", "prev_url", "next_url")
  end
end
