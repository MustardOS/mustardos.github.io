# frozen_string_literal: true

Jekyll::Hooks.register %i[pages documents], :post_init do |item|
  full_path = Jekyll.sanitized_path(item.site.source, item.path)
  next unless File.exist?(full_path)

  determinator = Jekyll::LastModifiedAt::Determinator.new(item.site.source, item.path)
  item.data["last_modified_date"] = determinator.last_modified_at_time
end
