/* 18-geography-academy-grade-12.js — extracted from the single-file build by tools/split.py */
/* ------------------------------------------------------------------
   Geography Academy — Grade 12: «جغرافیا ۳ (کاربردی)» (کد ۱۱۲۲۱۸)
   Written from the official textbook (ed. 1404). Every string: [EN, FA].
------------------------------------------------------------------- */
window.GEO_ACADEMY_DATA.grades.push({
  id: 'g12', num: 12, accent: 'teal',
  title: ['Grade 12', 'پایه دوازدهم'],
  short: ['Applied geography', 'جغرافیای کاربردی'],
  desc: ['Geography of settlements (cities and villages and their management), geography of transport, and natural hazards and their management.',
         'جغرافیای سکونتگاه‌ها (شهر و روستا و مدیریت آن‌ها)، جغرافیای حمل‌ونقل، و مخاطرات طبیعی و مدیریت آن‌ها.'],
  lessons: [
    /* ---------------- درس ۱ ---------------- */
    {
      id: 'l1', minutes: 13,
      title: ['Cities and villages', 'شهرها و روستاها'],
      desc: ['Chapter 1 · Site and situation, city vs. village, hierarchy, urbanisation, metropolis and megalopolis, city–village links.', 'فصل ۱ · مقر و موقعیت، تفاوت شهر و روستا، سلسله‌مراتب، شهرنشینی، مادرشهر و مگالاپلیس، روابط شهر و روستا.'],
      learn: [
        { h: ['Site and situation', 'مقر و موقعیت'],
          p: ['Studying any settlement starts with its site and situation. Site (maqarr) is the exact place where the settlement stands and its original nucleus (e.g. the medieval fortress of Hollókő in Hungary). Situation is the settlement’s position relative to its surroundings – neighbouring villages, mines, routes – and its role in the region: Ahvaz on the Karun at a crossroads links Iraq, Fars, the southern ports and central Iran, giving it a wide sphere of influence. The two concepts complement each other.',
              'مطالعهٔ هر سکونتگاه با مقر و موقعیت آن آغاز می‌شود. مقر مکان اصلی و دقیق استقرار سکونتگاه روی زمین و هستهٔ اولیهٔ آن است (مانند قلعهٔ قرون‌وسطایی روستای هولوکو در مجارستان). موقعیت، وضعیت سکونتگاه نسبت به پیرامون – روستاهای مجاور، معادن، مسیرهای ارتباطی – و جایگاه آن در ناحیه است: اهواز در کنار کارون و در محل تقاطع راه‌ها، عراق، فارس، بنادر جنوبی و مرکز ایران را به هم پیوند می‌دهد و حوزهٔ نفوذ گسترده‌ای دارد. این دو مفهوم مکمل یکدیگرند.'] },
        { h: ['City or village? Hierarchy of settlements', 'شهر یا روستا؟ سلسله‌مراتب سکونتگاه‌ها'],
          p: ['There is no single agreed definition, but the main criteria are: economic activity (a higher share of the active population in farming, herding, fishing in villages; industry and services in cities), population size (a threshold – in Iran a settlement of a certain size with a municipality is a city), and the landscape (density, buildings, services). Settlements are ranked by population and function; each has a sphere of influence – the area that receives goods and services from it and exchanges people with it.',
              'تعریف واحدی وجود ندارد، اما مهم‌ترین ملاک‌ها عبارت‌اند از: نوع فعالیت اقتصادی (در روستا درصد بیشتری از جمعیت فعال در کشاورزی، دامداری و صید؛ در شهر صنعت و خدمات)، میزان جمعیت (آستانهٔ معین؛ در ایران سکونتگاهی با جمعیت معین که شهرداری دارد شهر است) و سیما و چشم‌انداز (تراکم، ساختمان‌ها، خدمات). سکونتگاه‌ها بر اساس جمعیت و عملکرد رتبه‌بندی می‌شوند و هر یک حوزهٔ نفوذی دارد؛ یعنی محدوده‌ای که از آن کالا و خدمات دریافت می‌کند و با آن رفت‌وآمد دارد.'] },
        { h: ['Urbanisation, metropolis, megalopolis', 'شهرنشینی، مادرشهر، مگالاپلیس'],
          p: ['Urbanisation – the rise in the share of urban population – is one of the biggest spatial changes of the 20th–21st centuries; more than half of humanity now lives in cities, highest in North America, Europe, Latin America and Australia, lowest but fastest-growing in Asia and Africa. A metropolis (mother city) is the largest and most important city of a region or country; as it grows with its suburbs it forms a metropolitan area (Tokyo with its region is the most populous). When several metropolises merge along transport corridors, a megalopolis appears – Boston–Washington in the USA, Tokyo–Yokohama in Japan, Seoul–Incheon, São Paulo, the Nile Delta.',
              'شهرنشینی – افزایش نسبت جمعیت شهری – از مهم‌ترین تغییرات فضای جغرافیایی در قرن‌های بیستم و بیست‌ویکم است؛ امروزه بیش از نیمی از مردم جهان شهرنشین‌اند؛ بیشترین سطح در امریکای شمالی، اروپا، امریکای لاتین و استرالیا و کمترین اما سریع‌ترین رشد در آسیا و افریقا. مادرشهر (متروپل) بزرگ‌ترین و مهم‌ترین شهر یک ناحیه یا کشور است؛ با گسترش حومه‌ها، منطقهٔ مادرشهری شکل می‌گیرد (توکیو با ناحیهٔ پیرامونش پرجمعیت‌ترین است). وقتی چند مادرشهر در امتداد راه‌های ارتباطی به هم می‌پیوندند، مگالاپلیس پدید می‌آید – بوستون تا واشنگتن در امریکا، توکیو–یوکوهاما در ژاپن، سئول–اینچئون، سائوپائولو، دلتای نیل.'] },
        { h: ['City–village relations and Iran', 'روابط شهر و روستا و ایران'],
          p: ['Cities and villages exchange flows: villages send raw materials, food, simple labour, handicrafts and leisure services; cities send factory goods, skilled labour, education, health, finance and IT services. Iran’s urban population grew from about 31% in 1335 to about 74% in 1395 through natural growth, migration and turning villages into cities (a village reaching a set population is declared a city and gets a municipality) or absorbing them into the urban fabric. Land reform in three stages transferred land from big landlords to small farmers, but poor implementation pushed many villagers to cities.',
              'شهر و روستا جریان‌های متقابل دارند: روستا مواد اولیه، مواد غذایی، نیروی کار ساده، صنایع دستی و خدمات فراغتی می‌فرستد و شهر کالاهای کارخانه‌ای، نیروی انسانی متخصص، خدمات آموزشی، درمانی، مالی و فناوری اطلاعات. جمعیت شهری ایران از حدود ۳۱٪ در ۱۳۳۵ به حدود ۷۴٪ در ۱۳۹۵ رسید؛ از سه طریق: رشد طبیعی، مهاجرت و تبدیل روستاها به شهر (روستایی که جمعیتش به حد معینی برسد شهر اعلام می‌شود و شهرداری می‌یابد) یا ادغام روستاها در بافت شهری. اصلاحات ارضی در سه مرحله زمین را از مالکان بزرگ به دهقانان خرده‌پا واگذار کرد، اما اجرای نادرست آن بسیاری از روستاییان را به شهرها کشاند.'] }
      ],
      tips: [
        ['Site = exact place & nucleus; situation = position relative to surroundings.', 'مقر = مکان دقیق و هستهٔ اولیه؛ موقعیت = جایگاه نسبت به پیرامون.'],
        ['Criteria city vs. village: economic activity, population, landscape.', 'ملاک‌های شهر و روستا: فعالیت اقتصادی، جمعیت، سیما و چشم‌انداز.'],
        ['Sphere of influence = area served by a settlement.', 'حوزهٔ نفوذ = محدوده‌ای که از سکونتگاه کالا و خدمات می‌گیرد.'],
        ['Metropolis → metropolitan area → megalopolis (Boston–Washington).', 'مادرشهر ← منطقهٔ مادرشهری ← مگالاپلیس (بوستون–واشنگتن).'],
        ['Iran urban share: ~31% (1335) → ~74% (1395).', 'سهم شهرنشینی ایران: حدود ۳۱٪ (۱۳۳۵) ← حدود ۷۴٪ (۱۳۹۵).']
      ],
      activity: {
        type: 'mapfind',
        title: ['Countries of the great megalopolises', 'کشورهای مگالاپلیس‌های بزرگ'],
        hint: ['Find the USA (Boston–Washington), Japan (Tokyo–Yokohama), South Korea (Seoul–Incheon), Brazil (São Paulo), Egypt (Nile Delta) and Hungary (Hollókő village).', 'امریکا (بوستون–واشنگتن)، ژاپن (توکیو–یوکوهاما)، کرهٔ جنوبی (سئول–اینچئون)، برزیل (سائوپائولو)، مصر (دلتای نیل) و مجارستان (روستای هولوکو) را پیدا کن.'],
        targets: ['US', 'JP', 'KR', 'BR', 'EG', 'HU'],
        bounds: [[-45, -140], [75, 170]]
      },
      quiz: [
        { q: ['The exact place where a settlement is built and its original nucleus is its…', 'مکان دقیق استقرار یک سکونتگاه و هستهٔ اولیهٔ آن چه نام دارد؟'],
          opts: [['Situation', 'موقعیت'], ['Site', 'مقر'], ['Sphere of influence', 'حوزهٔ نفوذ'], ['Hinterland', 'پس‌کرانه']], a: 1,
          why: ['Site deals with local factors; situation with the wider region.', 'مقر با عوامل محلی و موقعیت با ناحیهٔ وسیع‌تر سروکار دارد.'] },
        { q: ['Ahvaz’s crossroads position linking Iraq, Fars and the ports describes its…', 'قرارگرفتن اهواز در تقاطع راه‌های عراق، فارس و بنادر جنوبی بیانگر کدام مفهوم است؟'],
          opts: [['Site', 'مقر'], ['Situation', 'موقعیت'], ['Density', 'تراکم'], ['Land use', 'کاربری زمین']], a: 1,
          why: ['Situation = relations with the surroundings and role in the region.', 'موقعیت = ارتباط با پیرامون و جایگاه در ناحیه.'] },
        { q: ['Which is the most important criterion for telling a city from a village?', 'مهم‌ترین ملاک تفاوت شهر و روستا در کتاب کدام است؟'],
          opts: [['Type of economic activity', 'نوع فعالیت اقتصادی'], ['Colour of buildings', 'رنگ ساختمان‌ها'], ['Altitude', 'ارتفاع'], ['Climate', 'آب‌وهوا']], a: 0,
          why: ['Villages: farming, herding, fishing; cities: industry and services.', 'روستا: کشاورزی، دامداری، صید؛ شهر: صنعت و خدمات.'] },
        { q: ['Several metropolises merged along transport corridors form a…', 'به‌هم‌پیوستن چند مادرشهر در امتداد راه‌های ارتباطی چه چیزی پدید می‌آورد؟'],
          opts: [['Suburb', 'حومه'], ['Megalopolis', 'مگالاپلیس'], ['Village', 'روستا'], ['Satellite town', 'شهر اقماری']], a: 1,
          why: ['Boston–Washington and Tokyo–Yokohama are examples.', 'بوستون–واشنگتن و توکیو–یوکوهاما نمونه‌اند.'] },
        { q: ['Which continents have the lowest but fastest-growing urbanisation?', 'کدام قاره‌ها کمترین سطح اما سریع‌ترین رشد شهرنشینی را دارند؟'],
          opts: [['Europe and North America', 'اروپا و امریکای شمالی'], ['Asia and Africa', 'آسیا و افریقا'], ['Australia and Europe', 'استرالیا و اروپا'], ['Latin America and Europe', 'امریکای لاتین و اروپا']], a: 1,
          why: ['Asia and Africa are urbanising fastest.', 'آسیا و افریقا سریع‌ترین رشد شهرنشینی را دارند.'] },
        { q: ['Which is NOT one of the three ways Iran’s urban population grew?', 'کدام مورد جزء سه راه افزایش جمعیت شهری ایران نیست؟'],
          opts: [['Natural growth', 'رشد طبیعی'], ['Migration', 'مهاجرت'], ['Turning villages into cities / absorbing them', 'تبدیل روستاها به شهر یا ادغام آن‌ها'], ['Building new capitals', 'ساخت پایتخت‌های جدید']], a: 3,
          why: ['The three ways: natural increase, migration, village→city conversion.', 'سه راه: رشد طبیعی، مهاجرت، تبدیل روستا به شهر.'] }
      ]
    },
    /* ---------------- درس ۲ ---------------- */
    {
      id: 'l2', minutes: 12,
      title: ['Managing cities and villages', 'مدیریت شهر و روستا'],
      desc: ['Chapter 1 · Urban problems, sustainable and smart cities, land use, rural problems, institutions, spatial planning and GIS.', 'فصل ۱ · مشکلات شهری، شهر پایدار و هوشمند، کاربری زمین، مشکلات روستا، نهادها، آمایش سرزمین و GIS.'],
      learn: [
        { h: ['Problems of big cities', 'مشکلات شهرهای بزرگ'],
          p: ['Rapid growth brings housing shortage and homelessness (1.5 million homeless in the USA), slums and informal settlements on city edges (Kolkata, and around some Iranian cities), urban poverty linked to crime, traffic, pollution and pressure on services. Governments respond with cheap housing, housing loans and programmes such as Mehr housing and new towns like Pardis.',
              'رشد سریع شهرها کمبود مسکن و بی‌خانمانی (بیش از یک‌ونیم میلیون بی‌خانمان در امریکا)، زاغه‌نشینی و حاشیه‌نشینی در اطراف شهرها (کلکته و اطراف برخی شهرهای بزرگ ایران)، فقر شهری مرتبط با جرم و بزهکاری، ترافیک، آلودگی و فشار بر خدمات را در پی دارد. حکومت‌ها با ساخت مسکن ارزان‌قیمت، وام مسکن و طرح‌هایی مانند مسکن مهر و شهرهای جدیدی چون پردیس پاسخ می‌دهند.'] },
        { h: ['Sustainable and smart cities', 'شهر پایدار و شهر هوشمند'],
          p: ['A sustainable city meets the social, cultural and economic needs of residents fairly while its activities have the least harmful effect on the environment and do not endanger future generations; planning must balance three pillars – economy, society, environment. A smart city uses ICT and sensors for transport, energy, traffic and waste management (New York, Seoul, Singapore, Glasgow). Urban furniture – benches, lighting, tactile paving, signage – shapes quality of life and attracts tourists.',
              'شهر پایدار شهری است که در آن نیازهای اجتماعی، فرهنگی و اقتصادی ساکنان به‌طور مناسب و عادلانه برطرف می‌شود، فعالیت‌های شهری کمترین تأثیر نامطلوب را بر محیط زیست دارند و آیندهٔ نسل‌های بعد به خطر نمی‌افتد؛ برنامه‌ریزی باید به سه رکن اقتصاد، جامعه و محیط زیست توجه کند. شهر هوشمند از فناوری اطلاعات و ارتباطات و حسگرها برای حمل‌ونقل، مصرف انرژی، ترافیک و مدیریت پسماند استفاده می‌کند (نیویورک، سئول، سنگاپور، گلاسکو). مبلمان شهری – نیمکت، روشنایی، خط بساوایی نابینایان، تابلوها – کیفیت زندگی را می‌سازد و گردشگر جذب می‌کند.'] },
        { h: ['Land use and rural problems', 'کاربری زمین و مشکلات روستا'],
          p: ['Land-use study is central to urban planning: planners map residential, commercial, administrative, green, educational and health uses and compute each share of the city area. Villages suffer economic problems (low income, small plots, lack of jobs) and service problems (roads, water, health, schools) – the push factors of migration. Solutions worldwide include clean water supply, health education and micro-credit; in Iran the Jihad-e Sazandegi, the Housing Foundation (1358), rural roads (56,000 km in 1357 → 107,000 km), electricity, dehyaris and rural councils.',
              'مطالعهٔ کاربری زمین از موضوعات مهم برنامه‌ریزی شهری است: برنامه‌ریزان کاربری‌های مسکونی، تجاری، اداری، فضای سبز، آموزشی و درمانی را روی نقشه می‌آورند و سهم هر یک از مساحت شهر را محاسبه می‌کنند. روستاها با مشکلات اقتصادی (درآمد کم، خرده‌مالکی، بیکاری) و خدماتی (راه، آب، بهداشت، مدرسه) روبه‌رو هستند که عوامل دافعهٔ مهاجرت‌اند. راه‌حل‌ها در جهان: تأمین آب سالم، آموزش بهداشت و وام‌های خرد؛ در ایران جهاد سازندگی، بنیاد مسکن انقلاب اسلامی (۱۳۵۸)، راه‌های روستایی (۵۶ هزار کیلومتر در ۱۳۵۷ به ۱۰۷ هزار کیلومتر)، برق‌رسانی، دهیاری‌ها و شوراهای اسلامی روستا.'] },
        { h: ['Institutions, spatial planning and GIS', 'نهادها، آمایش سرزمین و GIS'],
          p: ['In Iran cities are planned and run by the Ministry of Roads & Urban Development, municipalities and Islamic city councils; villages by dehyaris and rural councils (under the Ministry of Interior). Spatial planning (amayesh-e sarzamin) organises geographic space and distributes population, activities and services in a balanced way – a hierarchy from the national comprehensive plan to regional and local plans. A geographic information system (GIS) has input, processing and output stages and stores map layers (roads, rivers, land use, population) for planning, land use, transport and crisis management.',
              'در ایران برنامه‌ریزی و مدیریت شهرها بر عهدهٔ وزارت راه و شهرسازی، شهرداری‌ها و شوراهای اسلامی شهر و مدیریت روستاها بر عهدهٔ دهیاری‌ها و شوراهای اسلامی روستا (زیر نظر وزارت کشور) است. آمایش سرزمین سامان‌دادن و نظم‌بخشیدن به فضاهای جغرافیایی و توزیع متوازن و منطقی جمعیت، فعالیت و خدمات است – با سلسله‌مراتبی از طرح جامع سرزمین تا طرح‌های منطقه‌ای و محلی. سامانهٔ اطلاعات جغرافیایی (GIS) سه بخش ورودی، پردازش و خروجی دارد و لایه‌های اطلاعاتی (راه‌ها، رودها، کاربری، جمعیت) را برای برنامه‌ریزی، کاربری زمین، حمل‌ونقل و مدیریت بحران ذخیره و تحلیل می‌کند.'] }
      ],
      tips: [
        ['Sustainable city = fair needs today + least environmental harm + future generations safe.', 'شهر پایدار = رفع عادلانهٔ نیازها + کمترین آسیب محیطی + امنیت نسل‌های آینده.'],
        ['Three pillars of sustainability: economy, society, environment.', 'سه رکن پایداری: اقتصاد، جامعه، محیط زیست.'],
        ['Smart city = ICT + sensors for transport, energy, traffic, waste.', 'شهر هوشمند = فناوری اطلاعات + حسگر برای حمل‌ونقل، انرژی، ترافیک، پسماند.'],
        ['Cities: Ministry of Roads & Urban Dev., municipality, city council; villages: dehyari, rural council.', 'شهر: وزارت راه و شهرسازی، شهرداری، شورای شهر؛ روستا: دهیاری، شورای روستا.'],
        ['GIS = input → processing → output; layers of spatial data.', 'GIS = ورودی ← پردازش ← خروجی؛ لایه‌های اطلاعات مکانی.']
      ],
      activity: {
        type: 'hotspot', scene: 'city',
        title: ['Land uses of a city', 'کاربری‌های یک شهر'],
        hint: ['Tap the markers to see the main land-use zones planners map in a city.', 'روی نشانگرها بزن تا کاربری‌های اصلی که برنامه‌ریزان روی نقشهٔ شهر می‌آورند را ببینی.'],
        points: [
          { x: 50, y: 50, t: ['Central business & administrative use', 'کاربری تجاری و اداری مرکزی'], d: ['Offices, banks and main markets in the core; high land value.', 'ادارات، بانک‌ها و بازارهای اصلی در مرکز؛ ارزش زمین بالا.'] },
          { x: 33, y: 42, t: ['Residential use', 'کاربری مسکونی'], d: ['Housing districts around the centre; planners compute their share of the city area.', 'محله‌های مسکونی پیرامون مرکز؛ برنامه‌ریزان سهم آن‌ها از مساحت شهر را محاسبه می‌کنند.'] },
          { x: 18, y: 72, t: ['Industrial use', 'کاربری صنعتی'], d: ['Factories and workshops placed away from homes, near transport routes.', 'کارخانه‌ها و کارگاه‌ها دور از مسکن و نزدیک راه‌های ارتباطی.'] },
          { x: 70, y: 30, t: ['Green space & parks', 'فضای سبز و پارک'], d: ['Per-capita green space depends on climate and population; key to a sustainable city.', 'سرانهٔ فضای سبز به اقلیم و جمعیت بستگی دارد؛ رکن شهر پایدار.'] },
          { x: 78, y: 62, t: ['Educational & health use', 'کاربری آموزشی و درمانی'], d: ['Schools, universities and hospitals distributed for fair access.', 'مدارس، دانشگاه‌ها و بیمارستان‌ها برای دسترسی عادلانه توزیع می‌شوند.'] },
          { x: 50, y: 88, t: ['Transport network', 'شبکهٔ ارتباطی'], d: ['Streets, metro and bus lanes; a smart city manages traffic with sensors.', 'خیابان‌ها، مترو و خطوط اتوبوس؛ شهر هوشمند ترافیک را با حسگرها مدیریت می‌کند.'] }
        ]
      },
      quiz: [
        { q: ['A city that meets residents’ needs fairly with the least harm to the environment and future generations is a…', 'شهری که نیازهای ساکنان را عادلانه و با کمترین آسیب به محیط زیست و نسل‌های آینده برطرف می‌کند، چه نام دارد؟'],
          opts: [['Smart city', 'شهر هوشمند'], ['Sustainable city', 'شهر پایدار'], ['Megalopolis', 'مگالاپلیس'], ['Satellite city', 'شهر اقماری']], a: 1,
          why: ['This is the textbook definition of a sustainable city.', 'این تعریف کتاب از شهر پایدار است.'] },
        { q: ['A smart city mainly relies on…', 'شهر هوشمند بیشتر بر چه چیزی متکی است؟'],
          opts: [['Wider roads', 'خیابان‌های پهن‌تر'], ['Information and communication technology and sensors', 'فناوری اطلاعات و ارتباطات و حسگرها'], ['More cars', 'خودروهای بیشتر'], ['Taller buildings', 'ساختمان‌های بلندتر']], a: 1,
          why: ['ICT manages transport, energy, traffic and waste.', 'فناوری اطلاعات حمل‌ونقل، انرژی، ترافیک و پسماند را مدیریت می‌کند.'] },
        { q: ['Which three pillars must urban planning balance for sustainability?', 'برنامه‌ریزی شهری برای پایداری باید به کدام سه رکن توجه کند؟'],
          opts: [['Roads, water, power', 'راه، آب، برق'], ['Economy, society, environment', 'اقتصاد، جامعه، محیط زیست'], ['Police, army, courts', 'پلیس، ارتش، دادگاه'], ['Housing, schools, shops', 'مسکن، مدرسه، مغازه']], a: 1,
          why: ['Sustainability rests on economic, social and environmental pillars.', 'پایداری بر سه رکن اقتصادی، اجتماعی و زیست‌محیطی استوار است.'] },
        { q: ['Who manages villages in Iran?', 'مدیریت روستاها در ایران بر عهدهٔ کیست؟'],
          opts: [['Municipality and city council', 'شهرداری و شورای شهر'], ['Dehyari and Islamic rural council', 'دهیاری و شورای اسلامی روستا'], ['Ministry of Roads', 'وزارت راه'], ['Ostandari only', 'فقط استانداری']], a: 1,
          why: ['Dehyaris and rural councils, under the Ministry of Interior.', 'دهیاری‌ها و شوراهای روستا، وابسته به وزارت کشور.'] },
        { q: ['Organising geographic space and distributing population and activities in a balanced way is called…', 'سامان‌دادن فضاهای جغرافیایی و توزیع متوازن جمعیت و فعالیت‌ها چه نام دارد؟'],
          opts: [['Land reform', 'اصلاحات ارضی'], ['Spatial planning (amayesh-e sarzamin)', 'آمایش سرزمین'], ['Urbanisation', 'شهرنشینی'], ['Zoning of slums', 'زاغه‌بندی']], a: 1,
          why: ['Amayesh-e sarzamin regulates the human–space–activity relation.', 'آمایش سرزمین رابطهٔ انسان، فضا و فعالیت را تنظیم می‌کند.'] },
        { q: ['The three stages of a GIS are…', 'سه بخش سامانهٔ اطلاعات جغرافیایی کدام‌اند؟'],
          opts: [['Input, processing, output', 'ورودی، پردازش، خروجی'], ['Map, compass, ruler', 'نقشه، قطب‌نما، خط‌کش'], ['Survey, print, sell', 'نقشه‌برداری، چاپ، فروش'], ['Photo, scan, copy', 'عکس، اسکن، کپی']], a: 0,
          why: ['Like any system: input → processing → output.', 'مانند هر سامانه: ورودی ← پردازش ← خروجی.'] },
        { q: ['Which foundation was set up in 1358 to provide housing for the deprived, especially villagers?', 'کدام نهاد در سال ۱۳۵۸ با هدف تأمین مسکن محرومان به‌ویژه روستاییان تأسیس شد؟'],
          opts: [['Statistical Centre', 'مرکز آمار'], ['Housing Foundation of the Islamic Revolution', 'بنیاد مسکن انقلاب اسلامی'], ['Ministry of Energy', 'وزارت نیرو'], ['Red Crescent', 'هلال احمر']], a: 1,
          why: ['The Housing Foundation focused on rural housing and services.', 'بنیاد مسکن بر مسکن و خدمات روستایی تمرکز داشت.'] }
      ]
    },
    /* ---------------- درس ۳ ---------------- */
    {
      id: 'l3', minutes: 13,
      title: ['Features and types of transport', 'ویژگی‌ها و انواع شیوه‌های حمل‌ونقل'],
      desc: ['Chapter 2 · Why transport matters and the five modes: road, rail, water, air and pipeline.', 'فصل ۲ · اهمیت حمل‌ونقل و پنج شیوهٔ جاده‌ای، ریلی، آبی، هوایی و لوله.'],
      learn: [
        { h: ['What is transport and why it matters', 'حمل‌ونقل چیست و چرا مهم است'],
          p: ['Transport is the movement of people (passengers), goods (freight) and information. No region is self-sufficient, so transport is called the key to development; it links places, spreads goods and ideas and changes geographic space. Transport evolved from animals and sailing ships to the steam locomotive, the car and the jet airliner. Straits and canals can even become political tools between states.',
              'حمل‌ونقل عبارت است از جابه‌جایی مردم (مسافر)، بار (کالا) و اطلاعات. هیچ ناحیه‌ای خودبسنده نیست؛ پس حمل‌ونقل را کلید توسعه می‌نامند؛ مکان‌ها را به هم پیوند می‌دهد، کالا و اندیشه را پخش می‌کند و فضای جغرافیایی را تغییر می‌دهد. حمل‌ونقل از حیوانات و کشتی بادبانی به لوکوموتیو بخار، خودرو و هواپیمای جت رسید. تنگه‌ها و کانال‌ها حتی می‌توانند به ابزار سیاسی میان کشورها تبدیل شوند.'] },
        { h: ['Road and rail', 'جاده‌ای و ریلی'],
          p: ['Five modes: four carry passengers and freight, one (pipeline) carries only freight. Road transport is the most common everywhere; it is flexible, reaches every point and serves short and medium distances, but causes traffic, accidents, fuel use and pollution; motorways with separated lanes appeared in the second half of the 20th century (Tehran–Karaj–Qazvin and Tehran–Qom are Iran’s busiest). Rail suits medium and long distances: one train carries the load of about ten trucks, uses less fuel per tonne and pollutes less, but needs flat land and costly track; France, Spain, Germany, Japan, China and Korea build high-speed trains (over ~250 km/h). Iran has no high-speed train yet; the Tehran–Qom–Isfahan high-speed line and electrification of Tehran–Mashhad are planned.',
              'پنج شیوه وجود دارد: چهار شیوه مسافر و بار و یک شیوه (لوله) فقط بار جابه‌جا می‌کند. حمل‌ونقل جاده‌ای متداول‌ترین شیوه در همه‌جاست؛ انعطاف‌پذیر است، به همهٔ نقاط دسترسی دارد و برای مسافت‌های کوتاه و متوسط مناسب است، اما ترافیک، تصادف، مصرف سوخت و آلودگی به همراه دارد؛ آزادراه‌ها با خطوط رفت‌وبرگشت جدا در نیمهٔ دوم قرن بیستم رایج شدند (تهران–کرج–قزوین و تهران–قم پرترددترین آزادراه‌های ایران‌اند). حمل‌ونقل ریلی برای مسافت‌های متوسط و طولانی مناسب است: هر قطار به اندازهٔ حدود ده کامیون بار می‌برد، سوخت کمتری مصرف می‌کند و آلایندگی کمتری دارد، اما به زمین هموار و خطوط پرهزینه نیاز دارد؛ فرانسه، اسپانیا، آلمان، ژاپن، چین و کره قطارهای پرسرعت (بیش از حدود ۲۵۰ کیلومتر بر ساعت) می‌سازند. در ایران هنوز قطار پرسرعت وجود ندارد؛ راه‌آهن سریع‌السیر تهران–قم–اصفهان و برقی‌کردن تهران–مشهد در دست اجراست.'] },
        { h: ['Water and air', 'آبی و هوایی'],
          p: ['Water transport (oceans, seas, lakes, rivers, canals) is the cheapest way to move huge and heavy cargo and carries most world trade; bulk carriers move oil, gas, minerals and grain, container ships move standardised boxes that cut port time, and ro-ro ships carry vehicles. It is slow and ports are expensive. Shahid Rajaee (Bandar Abbas) is Iran’s main container port. Air transport is the fastest and very safe; it needs no route but expensive airports and aircraft and uses more fuel; it suits light, valuable or perishable goods (electronics, flowers, medicine) and emergencies.',
              'حمل‌ونقل آبی (اقیانوس، دریا، دریاچه، رود، کانال) ارزان‌ترین راه جابه‌جایی کالاهای حجیم و سنگین است و بیشتر تجارت جهان با آن انجام می‌شود؛ کشتی‌های فله‌بر نفت، گاز، مواد معدنی و غلات را می‌برند، کشتی‌های کانتینری جعبه‌های استاندارد را که زمان توقف در بندر را کم می‌کنند و کشتی‌های رو–رو خودرو حمل می‌کنند. سرعت آن کم و ساخت بندر پرهزینه است. بندر شهید رجایی (بندرعباس) مهم‌ترین بندر کانتینری ایران است. حمل‌ونقل هوایی سریع‌ترین و بسیار ایمن است؛ به احداث مسیر نیاز ندارد اما فرودگاه و هواپیما گران است و سوخت بیشتری مصرف می‌کند؛ برای کالاهای سبک، ارزشمند یا فاسدشدنی (تجهیزات الکترونیکی، گل، دارو) و موارد اضطراری مناسب است.'] },
        { h: ['Pipelines', 'خطوط لوله'],
          p: ['Pipelines carry fluids – oil, oil products, gas, petrochemicals, water – underground, on the surface or on the sea bed, with pumping and pressure-reducing stations. They move huge volumes day and night cheaply, but need heavy investment and protection against earthquakes and war; smart sensors report leaks and corrosion. Iran has the longest oil and gas pipeline network among OPEC members, exports gas by pipeline to Turkey, Iraq, Azerbaijan and Armenia, and can host transit pipelines.',
              'خطوط لوله سیالات – نفت، فراورده‌های نفتی، گاز، مواد پتروشیمی، آب – را در زیر زمین، روی زمین یا بستر دریا با ایستگاه‌های پمپاژ و فشارشکن منتقل می‌کنند. حجم عظیمی را شبانه‌روزی و ارزان جابه‌جا می‌کنند، اما سرمایه‌گذاری زیاد و مراقبت در برابر زلزله و جنگ می‌خواهند؛ تجهیزات هوشمند نشت و خوردگی را گزارش می‌دهند. ایران طولانی‌ترین شبکهٔ خطوط لولهٔ نفت و گاز را در میان اعضای اوپک دارد، گاز را با خط لوله به ترکیه، عراق، آذربایجان و ارمنستان صادر می‌کند و قابلیت ایجاد خطوط لولهٔ ترانزیت را دارد.'] }
      ],
      tips: [
        ['Transport = moving passengers, freight and information; “key to development”.', 'حمل‌ونقل = جابه‌جایی مسافر، بار و اطلاعات؛ «کلید توسعه».'],
        ['Five modes; pipeline carries freight only.', 'پنج شیوه؛ لوله فقط بار می‌برد.'],
        ['Road = flexible, short/medium; rail = medium/long, 1 train ≈ 10 trucks.', 'جاده‌ای = انعطاف‌پذیر، مسافت کوتاه/متوسط؛ ریلی = متوسط/طولانی، یک قطار ≈ ده کامیون.'],
        ['Water = cheapest for bulk, slow; air = fastest, costly, light & perishable goods.', 'آبی = ارزان‌ترین برای بار حجیم، کند؛ هوایی = سریع‌ترین، گران، کالای سبک و فاسدشدنی.'],
        ['Shahid Rajaee = main container port; Iran exports gas by pipeline to Turkey, Iraq, Azerbaijan, Armenia.', 'شهید رجایی = بندر کانتینری اصلی؛ صادرات گاز با لوله به ترکیه، عراق، آذربایجان، ارمنستان.']
      ],
      activity: {
        type: 'dnd',
        title: ['Choose the right mode', 'شیوهٔ مناسب را انتخاب کن'],
        hint: ['Drag each cargo or feature to the transport mode that fits it best.', 'هر کالا یا ویژگی را به شیوهٔ حمل‌ونقل مناسبش بکش.'],
        buckets: [['Road', 'جاده‌ای'], ['Rail', 'ریلی'], ['Water', 'آبی'], ['Air', 'هوایی'], ['Pipeline', 'لوله']],
        items: [
          { t: ['Door-to-door delivery in a village', 'تحویل درب‌به‌درب در روستا'], b: 0 },
          { t: ['Most flexible, short distances', 'انعطاف‌پذیرترین، مسافت کوتاه'], b: 0 },
          { t: ['One vehicle carries ~10 truckloads', 'یک وسیله ≈ بار ده کامیون'], b: 1 },
          { t: ['Shinkansen high-speed line', 'خط پرسرعت شینکانزن'], b: 1 },
          { t: ['Containers of heavy goods across oceans', 'کانتینرهای کالای سنگین از اقیانوس'], b: 2 },
          { t: ['Cheapest for bulk grain and ore', 'ارزان‌ترین برای غلات و سنگ معدن فله'], b: 2 },
          { t: ['Fresh flowers and medicine, urgent', 'گل تازه و دارو، فوری'], b: 3 },
          { t: ['Fastest mode, no route needed', 'سریع‌ترین شیوه، بدون نیاز به مسیر'], b: 3 },
          { t: ['Natural gas export to Turkey', 'صادرات گاز طبیعی به ترکیه'], b: 4 },
          { t: ['Carries only fluids, day and night', 'فقط سیالات، شبانه‌روزی'], b: 4 }
        ]
      },
      quiz: [
        { q: ['Transport is the movement of…', 'حمل‌ونقل عبارت است از جابه‌جایی…'],
          opts: [['Goods only', 'فقط کالا'], ['People, goods and information', 'مردم، بار و اطلاعات'], ['People only', 'فقط مردم'], ['Money only', 'فقط پول']], a: 1,
          why: ['Passengers, freight and information.', 'مسافر، بار و اطلاعات.'] },
        { q: ['Which transport mode carries only freight?', 'کدام شیوهٔ حمل‌ونقل فقط بار جابه‌جا می‌کند؟'],
          opts: [['Rail', 'ریلی'], ['Air', 'هوایی'], ['Pipeline', 'لوله'], ['Water', 'آبی']], a: 2,
          why: ['Pipelines move fluids such as oil, gas and water.', 'خطوط لوله سیالاتی مانند نفت، گاز و آب را منتقل می‌کنند.'] },
        { q: ['One train can carry roughly the load of how many trucks?', 'هر قطار تقریباً به اندازهٔ چند کامیون بار حمل می‌کند؟'],
          opts: [['Two', 'دو'], ['Five', 'پنج'], ['Ten', 'ده'], ['Fifty', 'پنجاه']], a: 2,
          why: ['About ten trucks, with less fuel and pollution.', 'حدود ده کامیون، با سوخت و آلودگی کمتر.'] },
        { q: ['The cheapest way to move huge, heavy cargo over long distances is…', 'ارزان‌ترین شیوه برای جابه‌جایی کالاهای حجیم و سنگین در مسافت طولانی کدام است؟'],
          opts: [['Air', 'هوایی'], ['Water (ships)', 'آبی (کشتی)'], ['Road', 'جاده‌ای'], ['Motorcycle', 'موتورسیکلت']], a: 1,
          why: ['Ships carry most of the world’s trade cheaply, though slowly.', 'کشتی‌ها بیشتر تجارت جهان را ارزان اما آهسته جابه‌جا می‌کنند.'] },
        { q: ['Air transport is best for…', 'حمل‌ونقل هوایی برای کدام کالاها مناسب‌تر است؟'],
          opts: [['Coal and iron ore', 'زغال‌سنگ و سنگ آهن'], ['Light, valuable or perishable goods', 'کالاهای سبک، ارزشمند یا فاسدشدنی'], ['Crude oil', 'نفت خام'], ['Cement', 'سیمان']], a: 1,
          why: ['Electronics, flowers, medicine and emergencies.', 'تجهیزات الکترونیکی، گل، دارو و موارد اضطراری.'] },
        { q: ['Iran’s most important container port is…', 'مهم‌ترین بندر کانتینری ایران کدام است؟'],
          opts: [['Anzali', 'انزلی'], ['Shahid Rajaee (Bandar Abbas)', 'شهید رجایی (بندرعباس)'], ['Amirabad', 'امیرآباد'], ['Bushehr', 'بوشهر']], a: 1,
          why: ['Shahid Rajaee handles most of Iran’s container traffic.', 'بیشتر تخلیه و بارگیری کانتینری ایران در شهید رجایی انجام می‌شود.'] },
        { q: ['Iran exports natural gas by pipeline to which countries?', 'ایران گاز طبیعی را با خط لوله به کدام کشورها صادر می‌کند؟'],
          opts: [['Turkey, Iraq, Azerbaijan, Armenia', 'ترکیه، عراق، آذربایجان، ارمنستان'], ['Japan and Korea', 'ژاپن و کره'], ['Germany and France', 'آلمان و فرانسه'], ['Egypt and Libya', 'مصر و لیبی']], a: 0,
          why: ['Neighbouring countries linked by pipeline.', 'کشورهای همسایه‌ای که با خط لوله متصل‌اند.'] }
      ]
    },
    /* ---------------- درس ۴ ---------------- */
    {
      id: 'l4', minutes: 12,
      title: ['Transport management', 'مدیریت حمل‌ونقل'],
      desc: ['Chapter 2 · Safety, urban transport problems and solutions, Iran’s transit position, time zones and GPS.', 'فصل ۲ · ایمنی، مشکلات و راهکارهای حمل‌ونقل شهری، موقعیت ترانزیتی ایران، ساعت جهانی و GPS.'],
      learn: [
        { h: ['Safety and urban problems', 'ایمنی و مشکلات حمل‌ونقل شهری'],
          p: ['Road transport causes more accidents than any other mode, so safety needs rules (traffic law, freight rules), equipment (seat belts, airbags, life jackets) and monitoring (speed cameras, police). Big-city problems: traffic jams that waste hours and fuel, air pollution and breathing diseases, noise and visual pollution, lack of parking, old vehicles, unequal access of social groups to transport.',
              'حمل‌ونقل جاده‌ای بیش از سایر شیوه‌ها حادثه دارد؛ پس ایمنی نیازمند قوانین (مقررات راهنمایی و رانندگی، جابه‌جایی کالا)، تجهیزات (کمربند ایمنی، کیسهٔ هوا، جلیقهٔ نجات) و پایش (دوربین کنترل سرعت، پلیس) است. مشکلات شهرهای بزرگ: ترافیک که ساعت‌ها و سوخت را هدر می‌دهد، آلودگی هوا و بیماری‌های تنفسی، آلودگی صوتی و منظر، کمبود پارکینگ، خودروهای فرسوده و دسترسی نابرابر گروه‌های اجتماعی به وسایل حمل‌ونقل.'] },
        { h: ['Solutions: public and clean transport', 'راهکارها: حمل‌ونقل عمومی و پاک'],
          p: ['Cities expand public transport – metro, tram, bus rapid transit in dedicated lanes, electric buses (St Petersburg), cycling networks (Mexico City, the Netherlands) and pedestrian zones; some new eco-districts are designed so residents walk to stations and own few cars. Traffic-restricted zones, odd–even plans and smart traffic management reduce congestion.',
              'شهرها حمل‌ونقل عمومی را گسترش می‌دهند – مترو، تراموا، اتوبوس تندرو در مسیر ویژه، اتوبوس برقی (سن‌پترزبورگ)، شبکهٔ دوچرخه (مکزیکوسیتی، هلند) و پیاده‌راه؛ برخی محله‌های جدید طوری طراحی شده‌اند که ساکنان پیاده به ایستگاه برسند و خودروی شخصی کمی داشته باشند. محدودهٔ طرح ترافیک، طرح زوج و فرد و مدیریت هوشمند ترافیک ازدحام را کم می‌کند.'] },
        { h: ['Iran’s transit position', 'موقعیت ترانزیتی ایران'],
          p: ['Iran has an excellent location for transit between Central Asia, the Caucasus, the Persian Gulf and Europe; corridors such as the North–South corridor and rail links to Chabahar boost trade with the region. Security of transport is watched by the traffic police (FARAJA) and the IRGC. Useful services: the Roads Organisation portal 141.ir for routes, the railway’s online ticketing and the airports company site.',
              'ایران موقعیت جغرافیایی و ترابری بسیار مناسبی برای ترانزیت میان آسیای مرکزی، قفقاز، خلیج فارس و اروپا دارد؛ کریدورهایی مانند کریدور شمال–جنوب و اتصال راه‌آهن به چابهار تجارت با منطقه را رونق می‌دهد. پایش امنیت حمل‌ونقل بر عهدهٔ پلیس راهور فراجا و سپاه پاسداران است. سامانه‌های مفید: پایگاه ۱۴۱ سازمان راهداری برای مسیریابی، فروش اینترنتی بلیت راه‌آهن و سایت شرکت فرودگاه‌ها.'] },
        { h: ['Time zones and GPS', 'ساعت هماهنگ جهانی و GPS'],
          p: ['Railways and long voyages in the 19th century created confusion of local times, so the world adopted Coordinated Universal Time based on the Greenwich meridian: Earth turns 15° per hour, giving 24 zones; places east of Greenwich are ahead, west are behind, and crossing the International Date Line changes the date. Iran uses UTC+3:30. Flying from Tehran west to Najaf you set your watch back; east to Delhi you set it forward. GPS – 24+ satellites designed in the USA, first for military use – lets receivers in phones, cars, ships and planes find position, speed and route; navigation apps show maps, distance and travel time.',
              'راه‌آهن و سفرهای طولانی در قرن نوزدهم، ساعت‌های محلی را دچار سردرگمی کرد؛ پس جهان ساعت هماهنگ جهانی را بر مبنای نصف‌النهار گرینویچ پذیرفت: زمین هر ساعت ۱۵ درجه می‌چرخد و ۲۴ منطقهٔ زمانی دارد؛ نقاط شرق گرینویچ جلوتر و غرب آن عقب‌ترند و با عبور از خط روزگردان (خط بین‌المللی زمان) تاریخ عوض می‌شود. ساعت ایران UTC+3:30 است. در پرواز از تهران به سمت غرب (نجف) ساعت را عقب و به سمت شرق (دهلی) جلو می‌بریم. سامانهٔ موقعیت‌یاب جهانی (GPS) با بیش از ۲۴ ماهواره که در امریکا و ابتدا برای مقاصد نظامی طراحی شد، به گیرنده‌های تلفن همراه، خودرو، کشتی و هواپیما امکان تعیین موقعیت، سرعت و مسیر می‌دهد؛ نرم‌افزارهای مسیریابی نقشه، فاصله و زمان سفر را نشان می‌دهند.'] }
      ],
      tips: [
        ['Road transport has the most accidents; safety = rules + equipment + monitoring.', 'جاده‌ای بیشترین حادثه را دارد؛ ایمنی = قوانین + تجهیزات + پایش.'],
        ['Urban fixes: metro, BRT lanes, cycling, pedestrian zones, traffic restrictions.', 'راهکار شهری: مترو، اتوبوس تندرو، دوچرخه، پیاده‌راه، محدودهٔ ترافیک.'],
        ['Earth turns 15° per hour → 24 time zones; east of Greenwich is ahead.', 'زمین هر ساعت ۱۵ درجه می‌چرخد ← ۲۴ منطقهٔ زمانی؛ شرق گرینویچ جلوتر است.'],
        ['Crossing the International Date Line changes the date.', 'عبور از خط روزگردان تاریخ را تغییر می‌دهد.'],
        ['GPS: satellites, US-designed, first military; used for navigation everywhere.', 'GPS: ماهواره‌ای، طراحی امریکا، ابتدا نظامی؛ امروز برای مسیریابی همه‌جا.']
      ],
      activity: {
        type: 'mapfind',
        title: ['Ahead or behind Tehran?', 'جلوتر یا عقب‌تر از تهران؟'],
        hint: ['Find the countries from the time-zone examples: Iraq and the UK (west – behind Tehran), India and Japan (east – ahead of Tehran), plus the USA (GPS designer).', 'کشورهای مثال‌های اختلاف ساعت را پیدا کن: عراق و بریتانیا (غرب – عقب‌تر از تهران)، هند و ژاپن (شرق – جلوتر از تهران) و امریکا (طراح GPS).'],
        targets: ['IQ', 'GB', 'IN', 'JP', 'US'],
        bounds: [[-45, -140], [75, 170]]
      },
      quiz: [
        { q: ['Which mode of transport has the most accidents?', 'کدام شیوهٔ حمل‌ونقل بیشترین حوادث را دارد؟'],
          opts: [['Air', 'هوایی'], ['Rail', 'ریلی'], ['Road', 'جاده‌ای'], ['Pipeline', 'لوله']], a: 2,
          why: ['Road transport causes more accidents than any other mode.', 'حوادث جاده‌ای بیش از سایر شیوه‌هاست.'] },
        { q: ['Which is NOT a solution to urban transport problems?', 'کدام مورد راهکار مشکلات حمل‌ونقل شهری نیست؟'],
          opts: [['Dedicated bus lanes', 'مسیر ویژهٔ اتوبوس'], ['More private cars', 'افزایش خودروهای شخصی'], ['Cycling networks', 'شبکهٔ دوچرخه'], ['Metro lines', 'خطوط مترو']], a: 1,
          why: ['More private cars increase congestion and pollution.', 'خودروی شخصی بیشتر، ترافیک و آلودگی را زیاد می‌کند.'] },
        { q: ['Earth rotates how many degrees of longitude per hour?', 'زمین در هر ساعت چند درجهٔ طول جغرافیایی می‌چرخد؟'],
          opts: [['5°', '۵ درجه'], ['10°', '۱۰ درجه'], ['15°', '۱۵ درجه'], ['30°', '۳۰ درجه']], a: 2,
          why: ['360° ÷ 24 h = 15° per hour.', '۳۶۰ ÷ ۲۴ = ۱۵ درجه در ساعت.'] },
        { q: ['A passenger flying from Tehran to Delhi (east) should set the watch…', 'مسافری که از تهران به دهلی (شرق) پرواز می‌کند باید ساعت خود را…'],
          opts: [['Back', 'عقب ببرد'], ['Forward', 'جلو ببرد'], ['Not change', 'تغییر ندهد'], ['To Greenwich time', 'روی ساعت گرینویچ بگذارد']], a: 1,
          why: ['Places east of a meridian are ahead in time.', 'نقاط شرقی‌تر از نظر زمان جلوترند.'] },
        { q: ['Crossing the International Date Line changes the…', 'با عبور از خط روزگردان (خط بین‌المللی زمان) چه چیزی تغییر می‌کند؟'],
          opts: [['Season', 'فصل'], ['Date', 'تاریخ'], ['Climate', 'اقلیم'], ['Language', 'زبان']], a: 1,
          why: ['The date line lies opposite Greenwich at 180°.', 'خط روزگردان در ۱۸۰ درجه، آن سوی گرینویچ قرار دارد.'] },
        { q: ['GPS was first designed in the USA for…', 'سامانهٔ GPS در امریکا ابتدا برای چه مقصودی طراحی شد؟'],
          opts: [['Tourism', 'گردشگری'], ['Military purposes', 'مقاصد نظامی'], ['Farming', 'کشاورزی'], ['Weather forecasting', 'پیش‌بینی هوا']], a: 1,
          why: ['Later it became available to everyone for navigation.', 'بعدها برای مسیریابی در اختیار همه قرار گرفت.'] },
        { q: ['Which Iranian website gives route length and travel time between cities?', 'کدام پایگاه اینترنتی ایران طول مسیر و زمان سفر بین شهرها را نشان می‌دهد؟'],
          opts: [['141.ir', '141.ir'], ['airport.ir', 'airport.ir'], ['ioptc.ir', 'ioptc.ir'], ['amar.org.ir', 'amar.org.ir']], a: 0,
          why: ['141.ir is the Roads Organisation’s route-finding portal.', '۱۴۱ پایگاه مسیریابی سازمان راهداری است.'] }
      ]
    },
    /* ---------------- درس ۵ ---------------- */
    {
      id: 'l5', minutes: 13,
      title: ['Features and types of natural hazards', 'ویژگی‌ها و انواع مخاطرات طبیعی'],
      desc: ['Chapter 3 · Earthquakes, floods, mass movements and drought.', 'فصل ۳ · زمین‌لرزه، سیل، حرکات دامنه‌ای و خشکسالی.'],
      learn: [
        { h: ['Earthquakes', 'زمین‌لرزه'],
          p: ['Natural hazards – earthquake, volcano, flood, avalanche, tsunami, drought, wildfire – threaten life and property every year. Earthquakes happen where tectonic plates converge, diverge or slide past each other, and along active faults; the focus is the point of energy release deep in the crust and the epicentre is the point above it, where damage is greatest. Magnitude (energy) is measured on the Richter scale with seismographs – each step is about 31 times more energy – while intensity (damage) is measured on the Mercalli scale by field surveys. The two main belts are the Alpine–Himalayan belt and the Pacific Ring of Fire; Iran lies in the centre of the Alpine–Himalayan belt (Tabas, Rudbar–Manjil, Bam, Kermanshah…).',
              'مخاطرات طبیعی – زلزله، آتشفشان، سیل، بهمن، سونامی، خشکسالی، آتش‌سوزی جنگل – هر سال جان و مال بسیاری را تهدید می‌کنند. زمین‌لرزه در محل همگرایی، واگرایی یا لغزش صفحات پوسته و در امتداد گسل‌های فعال رخ می‌دهد؛ کانون، نقطهٔ آزادشدن انرژی در عمق و مرکز سطحی، نقطهٔ بالای آن است که بیشترین تخریب را دارد. بزرگی (انرژی) با مقیاس ریشتر و دستگاه لرزه‌نگار اندازه‌گیری می‌شود – هر واحد حدود ۳۱ برابر انرژی بیشتر – و شدت (میزان تخریب) با مقیاس مرکالی و بازدید میدانی. دو کمربند اصلی، کمربند کوهستانی آلپ–هیمالیا و کمربند اطراف اقیانوس آرام (حلقهٔ آتش) هستند؛ ایران در مرکز کمربند آلپ–هیمالیا قرار دارد (طبس، رودبار–منجیل، بم، کرمانشاه…).'] },
        { h: ['Floods', 'سیل'],
          p: ['River discharge (debi) is the volume of water passing a section per second; it rises with snowmelt in winter–spring. Floods happen when rain exceeds the capacity of the channel, from dam failure, or from rapid snowmelt. Human actions worsen them: building in the floodplain, changing land use, destroying vegetation in the catchment, blocking channels with waste. Catchment shape and soil permeability influence how fast water gathers.',
              'آبدهی (دبی) حجم آبی است که در زمان مشخص از یک مقطع رود می‌گذرد و در زمستان و اوایل بهار با ذوب برف افزایش می‌یابد. سیل زمانی رخ می‌دهد که بارش بیش از گنجایش مسیل باشد، سد بشکند یا برف به‌سرعت ذوب شود. دخالت انسان سیل را تشدید می‌کند: ساخت‌وساز در حریم رود و سیلاب‌دشت، تغییر کاربری اراضی، نابودی پوشش گیاهی حوضه، مسدودکردن مسیل با زباله. شکل حوضهٔ آبخیز و نفوذپذیری خاک بر سرعت تجمع آب اثر دارد.'] },
        { h: ['Mass movements', 'حرکات دامنه‌ای'],
          p: ['On slopes, weathered material moves downhill under gravity in four main types: creep (slow, unnoticed movement of soil), landslide (a large mass sliding on a steep slope – the most damaging), rockfall (free fall from cliffs) and mudflow/lahar (saturated material flowing like liquid, e.g. after volcanic ash and rain). Landslides can dam valleys and create lakes; Iran’s mountain provinces have many.',
              'در دامنه‌ها، مواد هوازده تحت تأثیر جاذبه به پایین حرکت می‌کنند و چهار نوع اصلی دارند: خزش (حرکت کند و نامحسوس خاک)، زمین‌لغزش (لغزش حجم بزرگی از مواد در دامنهٔ پرشیب – خسارت‌بارترین)، ریزش (سقوط آزاد سنگ از پرتگاه) و جریان گلی (مواد اشباع از آب که مانند مایع روان می‌شوند؛ مثلاً پس از خاکستر آتشفشانی و بارش). زمین‌لغزش می‌تواند دره را سد و دریاچهٔ سدی بسازد؛ استان‌های کوهستانی ایران زمین‌لغزش‌های زیادی دارند.'] },
        { h: ['Drought', 'خشکسالی'],
          p: ['Drought is a period when a region faces an unexpected shortage of rain and water compared with its long-term average; it may hit a small area, a province or a whole country and can last years. Its harm to living things is worse than plain aridity because ecosystems cannot adapt quickly. Drought reduces crops and pasture, dries wells and wetlands, causes dust storms and migration. Meteorological, hydrological and agricultural droughts are distinguished.',
              'خشکسالی دوره‌ای است که طی آن یک منطقه با کمبود غیرمنتظرهٔ بارش و ذخیرهٔ آب نسبت به میانگین درازمدت خود روبه‌رو می‌شود؛ ممکن است ناحیه‌ای کوچک، یک استان یا کل کشور را فراگیرد و سال‌ها ادامه یابد. خطر آن برای موجودات زنده بیش از خشکی دائمی است، زیرا موجودات نمی‌توانند به‌سرعت با شرایط جدید سازگار شوند. خشکسالی محصولات و مراتع را کم می‌کند، چاه‌ها و تالاب‌ها را می‌خشکاند و به گردوغبار و مهاجرت می‌انجامد. خشکسالی هواشناسی، هیدرولوژیک و کشاورزی از هم تفکیک می‌شوند.'] }
      ],
      tips: [
        ['Focus = deep source; epicentre = point above it, most damage.', 'کانون = منشأ در عمق؛ مرکز سطحی = نقطهٔ بالای آن با بیشترین تخریب.'],
        ['Richter = magnitude/energy (×31 per step); Mercalli = intensity/damage.', 'ریشتر = بزرگی/انرژی (هر واحد ×۳۱)؛ مرکالی = شدت/تخریب.'],
        ['Two belts: Alpine–Himalayan (Iran) and Pacific Ring of Fire.', 'دو کمربند: آلپ–هیمالیا (ایران) و اطراف اقیانوس آرام.'],
        ['Discharge = water volume per unit time; building in floodplains worsens floods.', 'دبی = حجم آب در واحد زمان؛ ساخت‌وساز در حریم رود سیل را تشدید می‌کند.'],
        ['Four mass movements: creep, landslide, rockfall, mudflow.', 'چهار حرکت دامنه‌ای: خزش، زمین‌لغزش، ریزش، جریان گلی.']
      ],
      activity: {
        type: 'hotspot', scene: 'plates',
        title: ['Anatomy of an earthquake', 'کالبدشکافی یک زمین‌لرزه'],
        hint: ['Tap the markers on the cross-section to learn the parts of an earthquake.', 'روی نشانگرهای برش زمین بزن تا اجزای زمین‌لرزه را بشناسی.'],
        points: [
          { x: 60, y: 64, t: ['Focus (hypocentre)', 'کانون زمین‌لرزه'], d: ['The point deep in the crust where stored energy is released along a fault.', 'نقطه‌ای در عمق پوسته که انرژی ذخیره‌شده در امتداد گسل آزاد می‌شود.'] },
          { x: 60, y: 40, t: ['Epicentre', 'مرکز سطحی'], d: ['The surface point directly above the focus; damage decreases with distance from it.', 'نقطهٔ سطحی درست بالای کانون؛ با دورشدن از آن تخریب کم می‌شود.'] },
          { x: 84, y: 45, t: ['Active fault', 'گسل فعال'], d: ['Displacement of the ground along active faults triggers quakes; keep distance when building.', 'جابه‌جایی زمین در امتداد گسل‌های فعال زلزله می‌آفریند؛ باید از آن‌ها فاصله گرفت.'] },
          { x: 20, y: 36, t: ['Plate boundary', 'مرز صفحات'], d: ['Plates converge, diverge or slide past each other – the world’s quake belts follow these edges.', 'صفحات به هم نزدیک یا از هم دور می‌شوند یا کنار هم می‌لغزند؛ کمربندهای زلزله بر این مرزها منطبق‌اند.'] },
          { x: 64, y: 25, t: ['Volcano', 'آتشفشان'], d: ['Volcanic belts coincide with quake belts; ash plus rain can create deadly mudflows (lahar).', 'کمربند آتشفشان با کمربند زلزله منطبق است؛ خاکستر و باران، جریان گلی مرگبار می‌سازد.'] },
          { x: 30, y: 80, t: ['Mantle currents', 'جریان‌های گوشته'], d: ['Convection in the mantle drives plate motion – the ultimate engine of earthquakes.', 'همرفت گوشته صفحات را حرکت می‌دهد؛ موتور اصلی زمین‌لرزه‌ها.'] }
        ]
      },
      quiz: [
        { q: ['The point on the surface directly above the earthquake focus is the…', 'نقطهٔ روی سطح زمین درست بالای کانون زمین‌لرزه چه نام دارد؟'],
          opts: [['Fault', 'گسل'], ['Epicentre', 'مرکز سطحی'], ['Hypocentre', 'کانون'], ['Crater', 'دهانه']], a: 1,
          why: ['Damage is greatest at the epicentre.', 'بیشترین تخریب در مرکز سطحی رخ می‌دهد.'] },
        { q: ['Which scale measures the energy released (magnitude) of an earthquake?', 'کدام مقیاس انرژی آزادشده (بزرگی) زمین‌لرزه را اندازه می‌گیرد؟'],
          opts: [['Mercalli', 'مرکالی'], ['Richter', 'ریشتر'], ['Beaufort', 'بوفورت'], ['Celsius', 'سلسیوس']], a: 1,
          why: ['Richter = magnitude; Mercalli = intensity of damage.', 'ریشتر = بزرگی؛ مرکالی = شدت تخریب.'] },
        { q: ['Iran lies in the centre of which earthquake belt?', 'ایران در مرکز کدام کمربند زمین‌لرزه قرار دارد؟'],
          opts: [['Pacific Ring of Fire', 'حلقهٔ آتش اقیانوس آرام'], ['Alpine–Himalayan belt', 'کمربند آلپ–هیمالیا'], ['Mid-Atlantic ridge', 'پشتهٔ میان‌اقیانوسی اطلس'], ['East African rift', 'شکاف شرق افریقا']], a: 1,
          why: ['The Alpine–Himalayan belt runs through Iran.', 'کمربند آلپ–هیمالیا از ایران می‌گذرد.'] },
        { q: ['The volume of water passing a river section in a given time is its…', 'حجم آبی که در زمان مشخص از یک مقطع رود می‌گذرد چه نام دارد؟'],
          opts: [['Discharge (debi)', 'آبدهی (دبی)'], ['Gradient', 'شیب'], ['Basin', 'حوضه'], ['Delta', 'دلتا']], a: 0,
          why: ['Discharge rises with snowmelt in spring.', 'آبدهی با ذوب برف در بهار افزایش می‌یابد.'] },
        { q: ['Which human action worsens floods?', 'کدام اقدام انسانی سیل را تشدید می‌کند؟'],
          opts: [['Planting vegetation in the catchment', 'کاشت پوشش گیاهی در حوضه'], ['Building in the river floodplain', 'ساخت‌وساز در حریم و سیلاب‌دشت رود'], ['Watershed management', 'آبخیزداری'], ['Flood-zone mapping', 'تهیهٔ نقشهٔ سیل‌گیر']], a: 1,
          why: ['Occupying the floodplain and blocking channels raise flood damage.', 'اشغال حریم رود و مسدودکردن مسیل خسارت سیل را بالا می‌برد.'] },
        { q: ['The slow, unnoticed downhill movement of slope material is called…', 'حرکت کند و نامحسوس مواد دامنه به پایین چه نام دارد؟'],
          opts: [['Landslide', 'زمین‌لغزش'], ['Creep', 'خزش'], ['Rockfall', 'ریزش'], ['Mudflow', 'جریان گلی']], a: 1,
          why: ['Creep is the slowest of the four mass movements.', 'خزش کندترین حرکت دامنه‌ای است.'] },
        { q: ['Drought is…', 'خشکسالی چیست؟'],
          opts: [['Permanent aridity of deserts', 'خشکی دائمی بیابان‌ها'], ['An unexpected shortage of rain and water compared with the long-term average', 'کمبود غیرمنتظرهٔ بارش و ذخیرهٔ آب نسبت به میانگین درازمدت'], ['A hot summer', 'یک تابستان گرم'], ['Lack of snow in winter only', 'فقط نباریدن برف در زمستان']], a: 1,
          why: ['Its harm is worse than aridity because life cannot adapt quickly.', 'خطر آن بیش از خشکی است زیرا موجودات به‌سرعت سازگار نمی‌شوند.'] }
      ]
    },
    /* ---------------- درس ۶ ---------------- */
    {
      id: 'l6', minutes: 13,
      title: ['Managing natural hazards', 'مدیریت مخاطرات طبیعی'],
      desc: ['Chapter 3 · The three phases of hazard management and measures for earthquakes, floods, landslides, drought; remote sensing.', 'فصل ۳ · سه مرحلهٔ مدیریت مخاطره و اقدامات برای زلزله، سیل، زمین‌لغزش و خشکسالی؛ سنجش از دور.'],
      learn: [
        { h: ['Hazard, crisis and the three phases', 'مخاطره، بحران و سه مرحلهٔ مدیریت'],
          p: ['A hazard is any environmental factor that suddenly threatens life, health or property; when its effects need urgent, extraordinary action it becomes a crisis. Hazard management is every action that prevents disasters or reduces their effects and prepares fast relief; it works in three phases – before (prevention, preparedness), during (response, rescue) and after (recovery, reconstruction). In Iran crisis management is led by the National Crisis Management Organisation (Ministry of Interior) with provincial offices under the ostandari.',
              'مخاطره هر عامل محیطی است که ناگهانی حیات، سلامت یا اموال را تهدید می‌کند؛ وقتی برطرف‌کردن آثارش نیازمند اقدامات اساسی، فوری و فوق‌العاده باشد به بحران تبدیل می‌شود. مدیریت مخاطرات همهٔ اقداماتی است که از بروز حوادث پیشگیری یا آثار آن را کم می‌کند و شرایط امدادرسانی سریع را فراهم می‌سازد؛ در سه مرحله انجام می‌شود – قبل از وقوع (پیشگیری، آمادگی)، حین وقوع (واکنش، نجات) و بعد از وقوع (بازتوانی، بازسازی). در ایران مسئولیت مدیریت بحران بر عهدهٔ سازمان مدیریت بحران کشور (وابسته به وزارت کشور) با ادارات کل استانی زیر نظر استانداری است.'] },
        { h: ['Managing earthquakes', 'مدیریت زمین‌لرزه'],
          p: ['Before: earthquake-resistant building and retrofitting, keeping cities away from active faults, early-warning systems (Mexico after 1985, Japan’s base isolation), watching signs such as changes in well and qanat water, drills and emergency kits. During: indoors take cover under a sturdy table away from windows; outdoors keep away from tall buildings, poles and shop signs; if driving stop away from power lines and stay in the car. After: rescue trapped people, first aid, beware of aftershocks, gas leaks and fire, temporary shelter, then reconstruction.',
              'قبل: مقاوم‌سازی و ساخت‌وساز مقاوم، دوری شهرها از گسل‌های فعال، سامانه‌های هشدار سریع (مکزیک پس از زلزلهٔ ۱۹۸۵، جداسازی پی در ژاپن)، توجه به نشانه‌هایی مانند تغییر سطح آب چاه و قنات، مانور و کیف اضطراری. حین: در ساختمان زیر میز محکم و دور از پنجره پناه بگیریم؛ در خیابان از ساختمان‌های بلند، تیر برق و تابلوها فاصله بگیریم؛ هنگام رانندگی خودرو را دور از خطوط برق متوقف کنیم و در آن بمانیم. بعد: نجات محبوس‌شدگان، کمک‌های اولیه، مراقبت از پس‌لرزه، نشت گاز و آتش‌سوزی، اسکان موقت و سپس بازسازی.'] },
        { h: ['Managing floods and landslides', 'مدیریت سیل و زمین‌لغزش'],
          p: ['Flood damage in Iran keeps rising mainly because settlements and land-use change invade riverbeds. Structural methods: dams, levees, channel widening, flood-diversion channels. Non-structural methods – cheaper, greener and better in the long run: defining river limits and flood-zone maps, banning construction in flood-prone areas, watershed management and vegetation to let rain soak in, warning systems. After a flood: temporary shelter away from danger, medical centres, restoring roads, preventing disease. Landslides are local but dangerous: avoid steep unstable slopes, drain water, plant slopes; leave the path of mud quickly and alert rescue services.',
              'خسارت سیل در ایران رو به افزایش است؛ دلیل اصلی آن توسعهٔ سکونتگاه‌ها و تغییر کاربری اراضی در بستر رودهاست. روش‌های سازه‌ای: سد، خاکریز و دیوارهٔ ساحلی، تعریض مسیل، کانال انحراف سیل. روش‌های غیرسازه‌ای – کم‌هزینه‌تر، سازگارتر با محیط زیست و در درازمدت مفیدتر: تعیین حریم رودخانه و نقشهٔ مناطق سیل‌گیر، پرهیز از ساخت‌وساز در محدودهٔ سیل‌گیر، آبخیزداری و تقویت پوشش گیاهی برای نفوذ باران، سامانه‌های هشدار. بعد از سیل: اسکان موقت دور از خطر، استقرار مراکز درمانی، بازکردن راه‌ها، پیشگیری از بیماری. زمین‌لغزش گستره‌ای محدود اما خطرناک دارد: پرهیز از دامنه‌های پرشیب ناپایدار، زهکشی آب، کاشت گیاه در دامنه؛ خروج سریع از مسیر لغزش و گل و اطلاع به امداد.'] },
        { h: ['Managing drought and remote sensing', 'مدیریت خشکسالی و سنجش از دور'],
          p: ['Drought management: rain-water harvesting and recharging aquifers with check dams and gabion dams, pressurised (drip and sprinkler) irrigation, drought-tolerant crops, adjusting cropping patterns, water-saving and public awareness. Remote sensing is the collection of information about the Earth’s surface without contact, through sensors on satellites and aircraft that record digital images – including things the eye cannot see, such as heat, gases and vegetation health – and helps monitor floods, drought, fires and land-use change.',
              'مدیریت خشکسالی: جمع‌آوری آب باران و نفوذدهی آن به سفره‌ها با سدهای خشکه‌چین و گابیونی، آبیاری تحت فشار (قطره‌ای و بارانی)، کشت محصولات کم‌آب‌بر، اصلاح الگوی کشت، صرفه‌جویی و آگاهی عمومی. سنجش از دور دانش و فن جمع‌آوری اطلاعات از پدیده‌های سطح زمین بدون تماس مستقیم، با سنجنده‌های نصب‌شده روی ماهواره و هواپیماست که تصاویر رقومی (دیجیتال) ثبت می‌کنند – حتی پدیده‌های نامرئی مانند انرژی گرمایی، گازها و سلامت پوشش گیاهی – و به پایش سیل، خشکسالی، آتش‌سوزی و تغییر کاربری زمین کمک می‌کند.'] }
      ],
      tips: [
        ['Three phases: before (prevent/prepare), during (respond), after (recover).', 'سه مرحله: قبل (پیشگیری/آمادگی)، حین (واکنش)، بعد (بازتوانی).'],
        ['Iran: National Crisis Management Organisation, Ministry of Interior.', 'ایران: سازمان مدیریت بحران کشور، وابسته به وزارت کشور.'],
        ['Quake: cover under sturdy table; outdoors away from buildings & poles.', 'زلزله: زیر میز محکم؛ بیرون دور از ساختمان و تیر برق.'],
        ['Floods: structural (dams, levees) vs. non-structural (river limits, watershed management) – non-structural preferred.', 'سیل: سازه‌ای (سد، خاکریز) و غیرسازه‌ای (حریم رود، آبخیزداری) – غیرسازه‌ای ارجح.'],
        ['Drought: rain harvesting, drip irrigation, low-water crops; remote sensing monitors hazards.', 'خشکسالی: جمع‌آوری باران، آبیاری قطره‌ای، کشت کم‌آب‌بر؛ سنجش از دور برای پایش.']
      ],
      activity: {
        type: 'dnd',
        title: ['Before, during or after?', 'قبل، حین یا بعد؟'],
        hint: ['Sort each action into the phase of hazard management it belongs to.', 'هر اقدام را در مرحلهٔ مربوط به مدیریت مخاطره قرار بده.'],
        buckets: [['Before the hazard', 'قبل از وقوع'], ['During the hazard', 'حین وقوع'], ['After the hazard', 'بعد از وقوع']],
        items: [
          { t: ['Retrofitting buildings against quakes', 'مقاوم‌سازی ساختمان‌ها در برابر زلزله'], b: 0 },
          { t: ['Drawing flood-zone maps', 'تهیهٔ نقشهٔ مناطق سیل‌گیر'], b: 0 },
          { t: ['Earthquake drills and emergency kit', 'مانور زلزله و کیف اضطراری'], b: 0 },
          { t: ['Taking cover under a sturdy table', 'پناه‌گرفتن زیر میز محکم'], b: 1 },
          { t: ['Stopping the car away from power lines', 'توقف خودرو دور از خطوط برق'], b: 1 },
          { t: ['Leaving the path of a mudflow quickly', 'خروج سریع از مسیر جریان گل'], b: 1 },
          { t: ['Setting up temporary shelters', 'برپایی اسکان موقت'], b: 2 },
          { t: ['Restoring roads and services', 'بازکردن راه‌ها و بازسازی خدمات'], b: 2 },
          { t: ['Preventing disease outbreaks', 'پیشگیری از شیوع بیماری'], b: 2 }
        ]
      },
      quiz: [
        { q: ['Hazard management takes place in which three phases?', 'مدیریت مخاطره در کدام سه مرحله انجام می‌شود؟'],
          opts: [['Spring, summer, winter', 'بهار، تابستان، زمستان'], ['Before, during and after the event', 'قبل، حین و بعد از وقوع'], ['Local, national, global', 'محلی، ملی، جهانی'], ['Cheap, medium, costly', 'ارزان، متوسط، گران']], a: 1,
          why: ['Prevention/preparedness, response, recovery.', 'پیشگیری و آمادگی، واکنش، بازتوانی.'] },
        { q: ['Which body is responsible for crisis management in Iran?', 'مسئولیت مدیریت بحران در ایران بر عهدهٔ کدام نهاد است؟'],
          opts: [['Ministry of Education', 'وزارت آموزش‌وپرورش'], ['National Crisis Management Organisation (Ministry of Interior)', 'سازمان مدیریت بحران کشور (وزارت کشور)'], ['Central Bank', 'بانک مرکزی'], ['Ministry of Oil', 'وزارت نفت']], a: 1,
          why: ['With provincial offices under the ostandari.', 'با ادارات استانی زیر نظر استانداری.'] },
        { q: ['During an earthquake, if you are indoors you should…', 'هنگام زلزله اگر داخل ساختمان هستید باید…'],
          opts: [['Run to the balcony', 'به بالکن بدوید'], ['Take cover under a sturdy table away from windows', 'زیر میز محکم و دور از پنجره پناه بگیرید'], ['Use the lift', 'از آسانسور استفاده کنید'], ['Stand by the window', 'کنار پنجره بایستید']], a: 1,
          why: ['Cover protects from falling objects; windows can shatter.', 'میز از سقوط اشیا محافظت می‌کند؛ شیشه‌ها می‌شکنند.'] },
        { q: ['Which is a non-structural flood-management method?', 'کدام مورد روش غیرسازه‌ای مدیریت سیل است؟'],
          opts: [['Building a dam', 'ساخت سد'], ['Building levees', 'احداث خاکریز'], ['Defining river limits and banning construction in flood zones', 'تعیین حریم رود و منع ساخت‌وساز در مناطق سیل‌گیر'], ['Widening the channel', 'تعریض مسیل']], a: 2,
          why: ['Non-structural methods are cheaper and greener in the long run.', 'روش‌های غیرسازه‌ای در درازمدت کم‌هزینه‌تر و سازگارترند.'] },
        { q: ['The main reason flood damage keeps rising in Iran is…', 'دلیل اصلی افزایش خسارت سیل در ایران چیست؟'],
          opts: [['More rain every year', 'افزایش بارش هر سال'], ['Expansion of settlements and land-use change in riverbeds', 'توسعهٔ سکونتگاه‌ها و تغییر کاربری در بستر رودها'], ['Fewer dams', 'کاهش سدها'], ['Colder winters', 'زمستان‌های سردتر']], a: 1,
          why: ['Occupying river beds and floodplains multiplies losses.', 'اشغال بستر و حریم رودها خسارت را چند برابر می‌کند.'] },
        { q: ['Which is a drought-management measure?', 'کدام مورد از راهکارهای مدیریت خشکسالی است؟'],
          opts: [['Flood irrigation of all fields', 'آبیاری غرقابی همهٔ مزارع'], ['Pressurised (drip/sprinkler) irrigation and low-water crops', 'آبیاری تحت فشار (قطره‌ای/بارانی) و کشت محصولات کم‌آب‌بر'], ['Building in floodplains', 'ساخت‌وساز در سیلاب‌دشت'], ['Cutting slope vegetation', 'قطع پوشش گیاهی دامنه']], a: 1,
          why: ['Plus rain harvesting with check and gabion dams.', 'به‌علاوهٔ جمع‌آوری آب باران با سدهای خشکه‌چین و گابیونی.'] },
        { q: ['Collecting information about Earth’s surface from satellite sensors without direct contact is…', 'جمع‌آوری اطلاعات از سطح زمین با سنجنده‌های ماهواره‌ای و بدون تماس مستقیم چه نام دارد؟'],
          opts: [['GIS', 'GIS'], ['Remote sensing', 'سنجش از دور'], ['Field survey', 'کار میدانی'], ['Census', 'سرشماری']], a: 1,
          why: ['Remote sensing records digital images, even of invisible phenomena.', 'سنجش از دور تصاویر رقومی حتی از پدیده‌های نامرئی ثبت می‌کند.'] }
      ]
    }
  ]
});
