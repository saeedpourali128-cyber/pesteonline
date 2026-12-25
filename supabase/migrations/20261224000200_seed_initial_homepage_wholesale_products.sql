-- Initial wholesale catalogue entries used by both the homepage and the admin product manager.
-- Existing admin edits are preserved if this migration is re-run.
insert into public.shop_products
  (name, slug, category, short_description, description, cover_image, gallery_urls, specifications, is_featured, is_active, sort_order)
values
  (
    'پسته اکبری', 'akbari', 'akbari',
    'دانه‌های کشیده و درشت برای بازارهای ممتاز',
    'پسته اکبری با فرم کشیده و دانه‌های درشت شناخته می‌شود. سایزبندی، یکنواختی و مشخصات کیفی هر محموله بر اساس نمونه و سفارش خریدار تأیید می‌شود.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/akbari/akbari-pistachio.webp',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/akbari/akbari-pistachio.webp',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp'
    ],
    array[]::text[], true, true, 10
  ),
  (
    'پسته احمدآقایی', 'ahmad-aghaei', 'ahmad-aghaei',
    'ظاهر کشیده و روشن با درجات قابل عرضه متنوع',
    'پسته احمدآقایی به‌خاطر ظاهر کشیده شناخته می‌شود. سایز و مشخصات محموله بر اساس نمونه واقعی و نیاز خریدار انتخاب می‌شود.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp'
    ],
    array[]::text[], true, true, 20
  ),
  (
    'پسته فندقی', 'fandoghi', 'fandoghi',
    'گزینه‌ای پرکاربرد برای سفارش‌های عمده',
    'پسته فندقی با فرم گردتر شناخته می‌شود. سایزبندی و مشخصات هر محموله پیش از ثبت سفارش با خریدار هماهنگ می‌شود.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/Untitled%20folder/fandoghi%20pistachio.jpg',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/Untitled%20folder/fandoghi%20pistachio.jpg',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp'
    ],
    array[]::text[], true, true, 30
  ),
  (
    'پسته کله‌قوچی', 'kaleh-ghouchi', 'kaleh-ghouchi',
    'دانه‌های درشت و گرد با سایزبندی متنوع',
    'پسته کله‌قوچی با دانه‌های درشت و گرد شناخته می‌شود. یکنواختی سایز و مشخصات کیفی هر محموله بر اساس نمونه بررسی می‌شود.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp'
    ],
    array[]::text[], true, true, 40
  ),
  (
    'پسته بادامی', 'badami', 'badami',
    'فرم کشیده برای مصارف و بازارهای گوناگون',
    'پسته بادامی فرم کشیده‌تری دارد. انتخاب محموله مطابق سایز و مشخصات کیفی مورد توافق خریدار انجام می‌شود.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp'
    ],
    array[]::text[], true, true, 50
  ),
  (
    'مغز پسته', 'pistachio-kernels', 'pistachio-kernels',
    'برای صنایع غذایی و فرآوری',
    'مغز پسته برای صنایع غذایی و فرآوری عرضه می‌شود. رنگ، اندازه، درصد شکستگی و خلوص باید با کاربرد موردنظر خریدار تطبیق داشته باشد.',
    'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-01.webp',
    array[
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-01.webp',
      'https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-02.webp'
    ],
    array[]::text[], true, true, 60
  )
on conflict (slug) do nothing;
