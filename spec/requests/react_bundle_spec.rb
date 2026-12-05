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

  it "renders a story list row through StoryListDetail" do
    story = create(:story, title: "React row title")

    get "/"

    expect(response).to be_successful
    expect(response.body).to include("React row title")
    expect(response.body).to include(%(id="story_#{story.short_id}"))
    expect(response.body).to include("story-list-detail-props")
    expect(response.body).to include('class="upvoter"')
  end
end
