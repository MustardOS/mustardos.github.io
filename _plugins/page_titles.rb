# frozen_string_literal: true

module MustardOS
  class PageTitles < Jekyll::Generator
    priority :low

    def generate(site)
      titled = site.pages.select { |page| page.data["title"] && page.data["layout"] != "redirect" }
      titled.each { |page| page.data["full_title"] ||= full_title(page.data) }

      listed = titled.reject { |page| page.data["search_exclude"] }
      listed.group_by { |page| page.data["full_title"] }.each do |title, pages|
        next if pages.one?

        Jekyll.logger.warn "Page titles:", "\"#{title}\" is used by #{pages.map(&:path).join(', ')}. Add a full_title."
      end
    end

    private

    def full_title(data)
      menu = data.values_at("ancestor", "parent").compact.find { |name| name.end_with?(" Menu") }
      menu ? "#{menu.delete_suffix(' Menu')} #{data['title']}" : data["title"]
    end
  end

  module PageSummary
    LONGEST = 160
    SHORTEST = 40

    def page_summary(html)
      visible = html.to_s.gsub(%r{<(script|style|template|svg)\b.*?</\1>}m, "")
      visible.scan(%r{<p\b[^>]*>(.*?)</p>}m).each do |(paragraph)|
        text = CGI.unescapeHTML(paragraph.gsub(/<[^>]+>/, " ")).gsub(/\s+/, " ").gsub(/ ([.,:;)])/, '\1').strip
        return shorten(text) if text.length >= SHORTEST
      end
      nil
    end

    private

    def shorten(text)
      return text if text.length <= LONGEST

      whole = text[0, LONGEST + 1][/\A.*[.!?](?=\s)/]
      return whole if whole && whole.length >= SHORTEST

      "#{text[0, LONGEST - 1].sub(/\s+\S*\z/, '').sub(/[,:;]\z/, '')}…"
    end
  end
end

Liquid::Template.register_filter(MustardOS::PageSummary)
