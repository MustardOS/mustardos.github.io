# frozen_string_literal: true

require "cgi"
require "json"

module MustardOS
  module Search
    DATA_URL = "/assets/js/search-data.json"
    DEVICES_URL = "/devices"
    ARTICLE = %r{<article class="page">(.*)</article>}m
    HIDDEN = %r{<(script|style|template|svg|nav|button|select)\b.*?</\1>}m
    BLOCK_END = %r{</(?:p|li|ul|ol|tr|h\d|div|section|pre|dd|dt)>|<(?:hr|br)\b[^>]*>}

    module_function

    def pages(site)
      found = site.pages.select do |page|
        page.data["title"] && page.data["search_exclude"] != true && page.output.to_s.match?(ARTICLE)
      end
      found.sort_by { |page| page.data["section"] ? 1 : 0 }
    end

    def text(html)
      plain = html.gsub(BLOCK_END, " . ").gsub(/<[^>]+>/, " ").gsub(/\s+/, " ").gsub(/ (?=[.,:;)])/, "")
                  .gsub(/([.:!?])(?:\s*\.)+(?=\s|\z)/, '\1').gsub(/\A[\s.]+/, "")
      CGI.unescapeHTML(plain).strip
    end

    def entries(page, base)
      name = page.data["full_title"]
      whole = { page: name, title: name, content: +"", url: base + page.url }
      return [whole] if page.data["layout"] == "release" && page.url.include?("/archive/")

      article = page.output[ARTICLE, 1].gsub(HIDDEN, " ").gsub(%r{<a class="heading-link".*?</a>}m, "")
      levels = page.data["layout"] == "module" ? "1-4" : "1-2"
      intro, *parts = article.split(/(?=<h[#{levels}]\b)/)
      whole[:content] << text(intro)

      parts.each_with_object([whole]) do |part, found|
        attributes, heading, rest = part.match(%r{\A<h\d([^>]*)>(.*?)</h\d>(.*)\z}m).captures
        title = text(heading)
        id = attributes[/id="([^"]+)"/, 1]
        content = text(rest)
        if id.nil? || title == page.data["title"]
          whole[:content] << " " << content
        elsif !content.empty?
          found << { page: name, title: title, content: content, url: "#{base}#{page.url}##{id}" }
        end
      end
    end

    def devices(site)
      page = site.pages.find { |candidate| candidate.url == DEVICES_URL }
      raise Jekyll::Errors::FatalException, "Search needs a page at #{DEVICES_URL}" unless page

      site.data["devices"].values.map do |device|
        { page: page.data["full_title"], title: "#{device["manufacturer"]} #{device["name"]}", content: device["desc"].to_s,
          also: device["internal"],
          url: "#{site.baseurl}#{DEVICES_URL}##{device["internal"]}" }
      end
    end

    def index(site)
      seen = {}
      found = pages(site).flat_map do |page|
        entries(page, site.baseurl.to_s).each_with_index.reject do |entry, place|
          next false if place.zero?

          key = [page.data["module"] || page.url, entry[:title], entry[:content]]
          seen.key?(key) || !(seen[key] = true)
        end.map(&:first)
      end
      found.concat(devices(site))
      found.each { |entry| entry[:content] = entry[:content].strip }
      JSON.generate(found)
    end
  end
end

Jekyll::Hooks.register :site, :post_render do |site|
  data = site.pages.find { |page| page.url == MustardOS::Search::DATA_URL }
  data.output = MustardOS::Search.index(site)
end
