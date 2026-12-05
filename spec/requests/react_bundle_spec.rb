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
end
