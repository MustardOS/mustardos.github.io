# frozen_string_literal: true

module MustardOS
  module PageBody
    HEADING = %r{<h([2-4])([^>]*)>(.*?)</h\1>}m
    LINK_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 9.5a3 3 0 0 0 4.2 0l2.4-2.4a3 3 0 0 0-4.2-4.2L8 3.8M9.5 6.5a3 3 0 0 0-4.2 0L2.9 8.9a3 3 0 0 0 4.2 4.2l.9-.9"/></svg>'
    FEWEST_CONTENTS = 3

    def page_body(html)
      used = html.scan(/\bid="([^"]+)"/).flatten.to_h { |id| [id, true] }
      html = html.gsub(HEADING) do |whole|
        level, attributes, heading = Regexp.last_match.captures
        id = attributes[/\bid="([^"]+)"/, 1]
        next whole if id.nil? && level != "2"

        unless id
          id = free_id(plain(heading), used)
          attributes += %( id="#{id}")
        end
        next whole if id.empty?

        %(<h#{level}#{attributes}>#{heading}<a class="heading-link" href="##{id}" aria-label="Link to this heading">#{LINK_ICON}</a></h#{level}>)
      end
      html.gsub(%r{(<div class="table-wrapper[^>]*>\s*)?<table.*?</table>}m) do |table|
        table.start_with?("<div") ? table : %(<div class="table-wrapper">#{table}</div>)
      end
    end

    def page_contents(html)
      found = html.scan(HEADING).filter_map do |level, attributes, heading|
        id = attributes[/\bid="([^"]+)"/, 1]
        next if id.nil? || plain(heading).empty?

        { "title" => plain(heading), "id" => id, "level" => level == "2" ? 1 : 2 }
      end
      found.length < FEWEST_CONTENTS ? [] : found
    end

    private

    def plain(heading)
      heading.gsub(%r{<a class="heading-link".*?</a>}m, "").gsub(/<[^>]+>/, "").gsub(/\s+/, " ").strip
    end

    def free_id(title, used)
      base = Jekyll::Utils.slugify(CGI.unescapeHTML(title)).to_s
      return "" if base.empty?

      id = base
      number = 1
      id = "#{base}-#{number += 1}" while used[id]
      used[id] = true
      id
    end
  end
end

Liquid::Template.register_filter(MustardOS::PageBody)
