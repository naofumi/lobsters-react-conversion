require "json"
require "open3"

# Renders a React page on the server. Feature specs read response HTML
# without executing JavaScript, so the list has to be in the document already.
# One Node process stays up and accepts one JSON object per line.
class ReactRenderer
  BUNDLE = Rails.root.join("app/assets/builds/react-server.cjs")

  class Error < StandardError
  end

  def self.render_component(component, props)
    shared.render(component, props)
  end

  def self.shared
    install_exit_hook
    @shared ||= new
  end

  def self.install_exit_hook
    return if defined?(@hooked) && @hooked

    @hooked = true
    at_exit { @shared&.stop }
  end

  def render(component, props)
    payload = JSON.generate({component: component, props: props})
    mutex.synchronize do
      ensure_process
      line = write_and_read(payload)
      if line.nil?
        stop
        ensure_process
        line = write_and_read(payload)
      end
      raise Error, "React renderer produced no output. #{stderr_tail}" if line.nil?

      parsed = JSON.parse(line)
      raise Error, parsed["error"] if parsed["error"]

      parsed.fetch("html")
    end
  end

  def stop
    stdin = @stdin
    stdout = @stdout
    stderr = @stderr
    wait = @wait
    @stdin = @stdout = @stderr = @wait = nil
    @started_mtime = nil
    stdin&.close unless stdin&.closed?
    stdout&.close unless stdout&.closed?
    stderr&.close unless stderr&.closed?
    return unless wait

    if wait.alive?
      Process.kill("TERM", wait.pid)
      wait.join(2)
    end
    Process.kill("KILL", wait.pid) if wait.alive?
  rescue Errno::ESRCH, Errno::EPERM
    nil
  end

  private

  def mutex
    @mutex ||= Mutex.new
  end

  def ensure_process
    mtime = BUNDLE.mtime if BUNDLE.exist?
    return if @wait&.alive? && mtime == @started_mtime

    stop
    raise Error, "Missing #{BUNDLE}. Run `npm run build`." unless BUNDLE.exist?

    @started_mtime = mtime
    @stderr_lines = []
    @stdin, @stdout, @stderr, @wait = Open3.popen3(
      {"NODE_ENV" => "production"},
      "node",
      BUNDLE.to_s,
      chdir: Rails.root.to_s
    )
    @stdin.sync = true
    @stdout.set_encoding(Encoding::UTF_8)
    Thread.new(@stderr) do |err|
      err.each_line do |entry|
        @stderr_lines << entry
        @stderr_lines.shift while @stderr_lines.size > 20
      end
    rescue IOError
      nil
    end
  end

  def write_and_read(payload)
    writer = Thread.new do
      @stdin.puts(payload)
    rescue IOError, Errno::EPIPE
      nil
    end
    line = @stdout.gets
    writer.join
    line
  end

  def stderr_tail
    lines = @stderr_lines || []
    lines.last(8).join
  end
end
