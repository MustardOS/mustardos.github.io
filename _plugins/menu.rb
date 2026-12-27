# frozen_string_literal: true

module MustardOS
  class Menu < Jekyll::Generator
    priority :lowest

    GLYPHS = "tour/assets/glyphs"
    OUTSIDE = "assets/images/external.svg"

    def generate(site)
      @source = site.source
      @icons = {}
      @pages = site.pages.select { |page| page.data["title"] && !page.data["nav_exclude"] }
      @below = @pages.group_by { |page| page.data["parent"] }
      @placed = {}

      site.data["menu"]["groups"].each do |group|
        links = Array(group["links"]).map { |entry| entry.merge("icon" => icon(OUTSIDE)) }
        group["items"] = Array(group["pages"]).map { |entry| root(entry) } + links
      end

      site.pages.each { |page| page.data["trail"] ||= hidden_trail(page) }
      warn_about_lost_pages
    end

    private

    def root(entry)
      page = @below[nil].find { |candidate| candidate.data["title"] == entry["title"] }
      raise "Menu: no top level page is called \"#{entry['title']}\". Check _data/menu.yml." unless page

      order = []
      item = place(page, [], order).merge("icon" => icon(entry["icon"] || "#{GLYPHS}/#{entry['glyph']}.svg"))
      order.each_cons(2) do |before, after|
        before.data["next"] = link(after)
        after.data["previous"] = link(before)
      end
      item
    end

    def icon(path)
      @icons[path] ||= begin
        file = File.join(@source, path)
        raise "Menu: there is no glyph at #{path}. Check _data/menu.yml." unless File.file?(file)

        svg = File.read(file)[%r{<svg.*</svg>}m]
        box = svg[/viewBox="([^"]+)"/, 1]
        paint = svg[/<svg[^>]*>/].scan(/\s(?:fill|stroke[a-z-]*)="[^"]*"/).join
        shapes = svg.sub(/<svg[^>]*>/, "").sub("</svg>", "")
        shapes = shapes.gsub(/\sd="[^"]*"/) { |line| line.gsub(/\d*\.\d{3,}/) { |number| number.to_f.round(2).to_s } }
        drawing = %(<svg viewBox="#{box}"#{paint} aria-hidden="true">#{shapes}</svg>)
        drawing.gsub(/\s(fill|stroke)="(?!none)[^"]*"/, ' \1="currentColor"').gsub(/\s+/, " ").gsub("> <", "><")
      end
    end

    def place(page, trail, order)
      @placed[page] = true
      order << page
      here = trail + [page]
      page.data["trail"] = here.map(&:url)
      page.data["crumbs"] = trail.map { |step| link(step) }
      kids = children(page, trail)
      page.data["kids"] = kids
      link(page).merge("items" => kids.map { |kid| place(kid, here, order) })
    end

    def children(page, trail)
      titles = trail.map { |step| step.data["title"] } << page.data["title"]
      shared = page.data["parent"] && @below[nil].any? { |top| top.data["title"] == page.data["title"] }
      kids = (@below[page.data["title"]] || []).select do |kid|
        grand, ancestor = kid.data.values_at("grand_parent", "ancestor")
        next if shared && grand.nil? && ancestor.nil?

        (grand.nil? || grand == page.data["parent"]) && (ancestor.nil? || titles.include?(ancestor)) && !@placed[kid]
      end
      kids.sort_by { |kid| [kid.data["nav_order"] ? 0 : 1, kid.data["nav_order"].to_f, kid.data["title"].downcase] }
    end

    def hidden_trail(page)
      parent = @placed.keys.find do |candidate|
        titles = (candidate.data["crumbs"] + [link(candidate)]).map { |step| step["title"] }
        titles.last == page.data["parent"] && (page.data["ancestor"].nil? || titles.include?(page.data["ancestor"]))
      end
      return [] unless parent

      page.data["crumbs"] = parent.data["crumbs"] + [link(parent)]
      parent.data["trail"]
    end

    def link(page)
      { "title" => page.data["title"], "url" => page.url }
    end

    def warn_about_lost_pages
      lost = @pages.reject { |page| @placed[page] || page.output_ext != ".html" }
      return if lost.empty?

      Jekyll.logger.warn "Menu:", "these pages have no place in the menu: #{lost.map(&:path).join(', ')}"
    end
  end
end
