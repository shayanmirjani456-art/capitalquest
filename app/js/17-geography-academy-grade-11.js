/* 17-geography-academy-grade-11.js — extracted from the single-file build by tools/split.py */
/* ------------------------------------------------------------------
   Geography Academy — Grade 11: «جغرافیا ۲ / جغرافیای ناحیه‌ای» (کد ۱۱۱۲۱۸)
   Written from the official textbook (ed. 1404). Every string: [EN, FA].
------------------------------------------------------------------- */
window.GEO_ACADEMY_DATA.grades.push({
  id: 'g11', num: 11, accent: 'violet',
  title: ['Grade 11', 'پایه یازدهم'],
  short: ['Regional geography', 'جغرافیای ناحیه‌ای'],
  desc: ['What a region is, natural regions (climate, landforms, biomes), human regions (culture, economy) and political regions (state, borders, geopolitics).',
         'ناحیه چیست، نواحی طبیعی (آب‌وهوا، ناهمواری، زیست‌بوم)، نواحی انسانی (فرهنگی، اقتصادی) و نواحی سیاسی (کشور، مرز، ژئوپلیتیک).'],
  lessons: [
    /* ---------------- درس ۱ ---------------- */
    {
      id: 'l1', minutes: 9,
      title: ['Meaning and concept of region', 'معنا و مفهوم ناحیه'],
      desc: ['Chapter 1 · What makes a region, the criteria and the methods of regionalisation.', 'فصل ۱ · ناحیه چیست، معیارها و روش‌های ناحیه‌بندی.'],
      learn: [
        { h: ['What is a region?', 'ناحیه چیست؟'],
          p: ['Every place on Earth has its own features and there is a coherence between them that makes it different from other places. A region (nahiyeh) is a part of the Earth’s surface whose parts and phenomena are homogeneous and similar, so it stands out from its surroundings and differs from them. One of the tasks of geographers is to study similarities and differences of places.',
              'هر مکان روی زمین ویژگی‌هایی دارد و میان اجزا و پدیده‌های آن نوعی پیوستگی و هماهنگی وجود دارد که آن را از سایر مکان‌ها متمایز می‌سازد. ناحیه بخشی از سطح زمین است که اجزا و پدیده‌های آن با هم همگونی و شباهت دارند و به همین سبب از پیرامون خود متمایز می‌شود و با آن‌ها تفاوت دارد. مطالعهٔ شباهت‌ها و تفاوت‌های مکان‌ها یکی از کارهای جغرافی‌دانان است.'] },
        { h: ['Criteria for regions', 'معیارهای ناحیه‌بندی'],
          p: ['Geographers use one or several criteria to define the limits of a region. (a) Natural criteria: climate (e.g. Iran divided by average rainfall, seasonal distribution and maximum daily rain), soil, vegetation, relief, biomes (as in the map of Canada’s biomes). (b) Human criteria: population, ethnic groups (Afghanistan’s ethnic regions), religion, language, culture, type of economic activity (industrial regions of Europe).',
              'جغرافی‌دان برای تعیین حدود یک ناحیه، یک یا چند معیار را به کار می‌گیرد. الف) معیارهای طبیعی: آب‌وهوا (مثلاً ناحیه‌بندی ایران بر اساس میانگین بارش سالانه، توزیع فصلی بارش و بیشترین بارش روزانه)، خاک، پوشش گیاهی، ناهمواری، زیست‌بوم (نقشهٔ زیست‌بوم‌های کانادا). ب) معیارهای انسانی: جمعیت، اقوام (نواحی قومی افغانستان)، دین، زبان، فرهنگ، نوع فعالیت اقتصادی (نواحی صنعتی اروپا).'] },
        { h: ['How regionalisation is done', 'روش ناحیه‌بندی'],
          p: ['After choosing the criteria, geographers collect data and show the regions on a map. Today new methods are used: modern cartography, aerial-photo interpretation, geographic information systems (GIS) and statistical methods. Regionalisation helps researchers and planners understand, compare and manage places.',
              'جغرافی‌دان پس از تعیین معیارها، داده‌ها را گردآوری می‌کند و نواحی را روی نقشه نشان می‌دهد. امروزه برای ناحیه‌بندی از روش‌های جدید نقشه‌کشی، تفسیر عکس‌های هوایی، سیستم‌های اطلاعات جغرافیایی (GIS) و روش‌های آماری استفاده می‌شود. ناحیه‌بندی به محققان و برنامه‌ریزان کمک می‌کند مکان‌ها را بشناسند، مقایسه و مدیریت کنند.'] }
      ],
      tips: [
        ['Region = part of the surface whose phenomena are homogeneous and differ from surroundings.', 'ناحیه = بخشی از سطح زمین با پدیده‌های همگون که از پیرامون متمایز است.'],
        ['Natural criteria: climate, soil, vegetation, relief, biome.', 'معیارهای طبیعی: آب‌وهوا، خاک، پوشش گیاهی، ناهمواری، زیست‌بوم.'],
        ['Human criteria: population, ethnicity, religion, language, economy.', 'معیارهای انسانی: جمعیت، قومیت، دین، زبان، فعالیت اقتصادی.'],
        ['Tools: maps, aerial photos, GIS, statistics.', 'ابزارها: نقشه، عکس هوایی، GIS، آمار.']
      ],
      activity: {
        type: 'dnd',
        title: ['Natural or human criterion?', 'معیار طبیعی یا انسانی؟'],
        hint: ['Sort each criterion used to define regions.', 'هر معیار ناحیه‌بندی را در گروه درست قرار بده.'],
        buckets: [['Natural criteria', 'معیارهای طبیعی'], ['Human criteria', 'معیارهای انسانی']],
        items: [
          { t: ['Average annual rainfall', 'میانگین بارش سالانه'], b: 0 },
          { t: ['Soil type', 'نوع خاک'], b: 0 },
          { t: ['Biome (e.g. tundra, taiga)', 'زیست‌بوم (توندرا، تایگا)'], b: 0 },
          { t: ['Relief and landforms', 'ناهمواری و اشکال زمین'], b: 0 },
          { t: ['Ethnic groups', 'اقوام'], b: 1 },
          { t: ['Religion', 'دین'], b: 1 },
          { t: ['Language', 'زبان'], b: 1 },
          { t: ['Type of economic activity', 'نوع فعالیت اقتصادی'], b: 1 }
        ]
      },
      quiz: [
        { q: ['A region is a part of the Earth’s surface whose…', 'ناحیه بخشی از سطح زمین است که…'],
          opts: [['Borders are fixed by law', 'مرزهایش با قانون تعیین شده'], ['Phenomena are homogeneous and differ from the surroundings', 'پدیده‌های آن همگون‌اند و با پیرامون تفاوت دارند'], ['Population is more than a million', 'جمعیت آن بیش از یک میلیون است'], ['Climate is always dry', 'آب‌وهوای آن همیشه خشک است']], a: 1,
          why: ['Homogeneity inside and difference from outside define a region.', 'همگونی درونی و تفاوت با پیرامون، ناحیه را تعریف می‌کند.'] },
        { q: ['Which is a natural criterion for regionalisation?', 'کدام مورد معیار طبیعی ناحیه‌بندی است؟'],
          opts: [['Language', 'زبان'], ['Religion', 'دین'], ['Vegetation', 'پوشش گیاهی'], ['Industry', 'صنعت']], a: 2,
          why: ['Vegetation, climate, soil and relief are natural criteria.', 'پوشش گیاهی، آب‌وهوا، خاک و ناهمواری معیارهای طبیعی‌اند.'] },
        { q: ['The map of ethnic groups in Afghanistan is an example of regions based on…', 'نقشهٔ اقوام افغانستان نمونهٔ ناحیه‌بندی بر اساس چه معیاری است؟'],
          opts: [['Climate', 'آب‌وهوا'], ['Human factors', 'عوامل انسانی'], ['Relief', 'ناهمواری'], ['Soil', 'خاک']], a: 1,
          why: ['Ethnicity is a human criterion.', 'قومیت معیاری انسانی است.'] },
        { q: ['Which modern tool is used for regionalisation?', 'کدام ابزار جدید در ناحیه‌بندی به کار می‌رود؟'],
          opts: [['Compass only', 'فقط قطب‌نما'], ['Geographic information systems (GIS)', 'سیستم اطلاعات جغرافیایی (GIS)'], ['Thermometer', 'دماسنج'], ['Telescope', 'تلسکوپ']], a: 1,
          why: ['GIS, aerial photos and statistics are the modern methods named.', 'GIS، تفسیر عکس هوایی و روش‌های آماری روش‌های جدیدند.'] },
        { q: ['Geographers may define a region with…', 'جغرافی‌دان برای تعیین حدود ناحیه از چند معیار استفاده می‌کند؟'],
          opts: [['Exactly one criterion', 'دقیقاً یک معیار'], ['One or several criteria', 'یک یا چند معیار'], ['Only natural criteria', 'فقط معیارهای طبیعی'], ['No criteria', 'بدون معیار']], a: 1,
          why: ['One or several criteria can be combined.', 'یک یا چند معیار می‌تواند ترکیب شود.'] }
      ]
    },
    /* ---------------- درس ۲ ---------------- */
    {
      id: 'l2', minutes: 9,
      title: ['Humans and regions', 'انسان و ناحیه'],
      desc: ['Chapter 1 · How people shape regions, interactions between regions, cores and transitional zones.', 'فصل ۱ · نقش انسان در شکل‌دادن نواحی، ارتباط نواحی، کانون و نواحی انتقالی.'],
      learn: [
        { h: ['People shape regions', 'انسان‌ها به نواحی شکل می‌دهند'],
          p: ['People change natural environments and create new regions – for example the floating markets of Bangkok created a special commercial–tourist region on the river. With knowledge, tools and technology humans have overcome many environmental limits, yet natural regions still influence life (e.g. livelihood in cold Ulaanbaatar vs. humid Jakarta).',
              'انسان‌ها در محیط‌های طبیعی تغییر ایجاد می‌کنند و نواحی جدیدی پدید می‌آورند؛ مثلاً بازارهای شناور بانکوک ناحیه‌ای تجاری–گردشگری خاص روی رودخانه ساخته‌اند. انسان با دانش، ابزار و فناوری بر بسیاری از موانع محیطی غلبه کرده، ولی نواحی طبیعی هنوز زندگی مردم را تحت تأثیر قرار می‌دهند (زندگی در اولان‌باتور سرد در برابر جاکارتای مرطوب).'] },
        { h: ['Regions interact and depend on politics', 'ارتباط نواحی و تأثیر تصمیم‌های سیاسی'],
          p: ['Every region exchanges goods, culture and people with other regions; even remote ones are economically linked today. Regions are also under the influence of governments’ political decisions – e.g. the treatment of the Rohingya Muslims in Myanmar changed the region and forced migration.',
              'هر ناحیه با نواحی دیگر مبادلات اقتصادی، فرهنگی، اجتماعی و سیاسی دارد و امروزه حتی دورافتاده‌ترین نواحی به‌ویژه از نظر اقتصادی به هم وابسته‌اند. نواحی تحت تأثیر تصمیم‌گیری‌های سیاسی حکومت‌ها نیز هستند؛ مثلاً رفتار حکومت میانمار با مسلمانان روهینگیا، ناحیه را دگرگون و مردم را آواره کرد.'] },
        { h: ['Core, borders and transitional zones', 'کانون، مرز و ناحیهٔ انتقالی'],
          p: ['Each region has a core where its homogeneous features are strongest; moving away from the core, these features weaken until the neighbouring region begins. Between two regions lies a transitional zone – e.g. the savanna between tropical forests and grasslands. Exact borders are hard to draw, especially for human regions like language and ethnic areas. Regions vary in scale: part of a village, a city, a province, a country or a continent.',
              'هر ناحیه کانون یا مرکزی دارد که بیشترین عوامل همگونی در آن دیده می‌شود؛ هرچه از کانون دور شویم، از همگونی کاسته و به مرز ناحیهٔ مجاور نزدیک می‌شویم. میان دو ناحیه، ناحیه‌ای انتقالی وجود دارد؛ مانند ساوان که ناحیهٔ انتقالی میان جنگل‌های استوایی و علفزارهاست. تعیین دقیق مرز نواحی دشوار است، به‌ویژه در نواحی انسانی مانند نواحی زبانی و قومی. وسعت نواحی متفاوت است: بخشی از روستا، شهر، استان، کشور یا قاره.'] },
        { h: ['Three families of regions', 'سه دستهٔ نواحی'],
          p: ['This book studies natural regions (climate, landform, biome), human regions (population, culture, economy – which form on the base of natural regions) and political regions – today almost every natural or human region is managed by a political or administrative unit with conventional borders.',
              'در این کتاب سه دسته ناحیه بررسی می‌شود: نواحی طبیعی (آب‌وهوایی، ناهمواری، زیستی)، نواحی انسانی (جمعیتی، فرهنگی، اقتصادی که در بستر نواحی طبیعی شکل می‌گیرند) و نواحی سیاسی؛ امروزه تقریباً همهٔ نواحی طبیعی و انسانی جهان زیر مدیریت نهادهای سیاسی یا اداری با مرزهای قراردادی قرار دارند.'] }
      ],
      tips: [
        ['Humans alter natural regions and create new ones (Bangkok floating markets).', 'انسان نواحی طبیعی را تغییر می‌دهد و نواحی تازه می‌سازد (بازار شناور بانکوک).'],
        ['Regions interact; political decisions shape them (Myanmar/Rohingya).', 'نواحی با هم ارتباط دارند؛ تصمیم‌های سیاسی بر آن‌ها اثر می‌گذارد (میانمار).'],
        ['Core = strongest homogeneity; transitional zone between two regions (savanna).', 'کانون = بیشترین همگونی؛ ناحیهٔ انتقالی بین دو ناحیه (ساوان).'],
        ['Scale ranges from part of a village to a continent.', 'مقیاس ناحیه از بخشی از روستا تا یک قاره متغیر است.']
      ],
      activity: {
        type: 'hotspot', scene: 'climate',
        title: ['From core to transition', 'از کانون تا ناحیهٔ انتقالی'],
        hint: ['Tap the markers from the Equator outward to see how regions grade into each other.', 'روی نشانگرها از استوا به بیرون بزن تا ببینی نواحی چگونه به هم تبدیل می‌شوند.'],
        points: [
          { x: 50, y: 50, t: ['Core of the tropical forest region', 'کانون ناحیهٔ جنگل استوایی'], d: ['Near the Equator homogeneity is strongest: heavy rain, dense forest.', 'نزدیک استوا همگونی بیشترین است: بارش سنگین و جنگل انبوه.'] },
          { x: 50, y: 40, t: ['Savanna – transitional zone', 'ساوان – ناحیهٔ انتقالی'], d: ['Trees thin out and grasses take over: the transition between forest and grassland.', 'درختان تنک و علف‌ها غالب می‌شوند: ناحیهٔ انتقالی میان جنگل و علفزار.'] },
          { x: 50, y: 30, t: ['Desert belt (~30°)', 'کمربند بیابانی (حدود ۳۰°)'], d: ['A new region with its own core: dry, sparse vegetation.', 'ناحیه‌ای تازه با کانون خود: خشک و کم‌گیاه.'] },
          { x: 50, y: 18, t: ['Temperate & polar regions', 'نواحی معتدل و قطبی'], d: ['Further from the desert core new homogeneous zones appear.', 'با دورشدن از کانون بیابان، نواحی همگون تازه‌ای پدید می‌آیند.'] }
        ]
      },
      quiz: [
        { q: ['The part of a region where its homogeneous features are strongest is its…', 'بخشی از ناحیه که بیشترین عوامل همگونی در آن دیده می‌شود چه نام دارد؟'],
          opts: [['Border', 'مرز'], ['Core', 'کانون'], ['Transitional zone', 'ناحیهٔ انتقالی'], ['Periphery', 'پیرامون']], a: 1,
          why: ['Homogeneity weakens as you move away from the core.', 'با دورشدن از کانون، همگونی کم می‌شود.'] },
        { q: ['Savanna is an example of a…', 'ساوان نمونهٔ کدام مورد است؟'],
          opts: [['Political region', 'ناحیهٔ سیاسی'], ['Transitional zone', 'ناحیهٔ انتقالی'], ['Language region', 'ناحیهٔ زبانی'], ['Industrial region', 'ناحیهٔ صنعتی']], a: 1,
          why: ['Savanna lies between tropical forests and grasslands.', 'ساوان میان جنگل‌های استوایی و علفزارها قرار دارد.'] },
        { q: ['Drawing exact borders is hardest for…', 'تعیین مرز دقیق برای کدام نواحی دشوارتر است؟'],
          opts: [['Climate regions', 'نواحی آب‌وهوایی'], ['Language and ethnic regions', 'نواحی زبانی و قومی'], ['Countries', 'کشورها'], ['Provinces', 'استان‌ها']], a: 1,
          why: ['Human regions such as language areas have fuzzy limits.', 'مرز نواحی انسانی مانند نواحی زبانی مبهم‌تر است.'] },
        { q: ['The floating markets of Bangkok show that…', 'بازارهای شناور بانکوک نشان می‌دهد که…'],
          opts: [['Nature cannot be changed', 'طبیعت تغییرناپذیر است'], ['Humans create new regions in natural environments', 'انسان در محیط طبیعی نواحی تازه می‌سازد'], ['Regions never interact', 'نواحی هرگز با هم ارتباط ندارند'], ['Rivers block trade', 'رودها مانع تجارت‌اند']], a: 1,
          why: ['A special commercial–tourist region was created on the river.', 'ناحیه‌ای تجاری–گردشگری خاص روی رودخانه ایجاد شده است.'] },
        { q: ['Human regions form on the base of…', 'نواحی انسانی در بستر کدام نواحی شکل می‌گیرند؟'],
          opts: [['Political regions', 'نواحی سیاسی'], ['Natural regions', 'نواحی طبیعی'], ['Economic regions', 'نواحی اقتصادی'], ['Cultural regions', 'نواحی فرهنگی']], a: 1,
          why: ['Population, cultural and economic regions rest on natural regions.', 'نواحی جمعیتی، فرهنگی و اقتصادی بر بستر نواحی طبیعی شکل می‌گیرند.'] }
      ]
    },
    /* ---------------- درس ۳ ---------------- */
    {
      id: 'l3', minutes: 12,
      title: ['Climatic regions', 'نواحی آب‌وهوایی'],
      desc: ['Chapter 2 · The atmosphere, temperature, pressure, air masses, rainfall and the Köppen climate groups.', 'فصل ۲ · هواکره، دما، فشار، توده‌های هوا، بارش و طبقه‌بندی کوپن.'],
      learn: [
        { h: ['Sun angle and temperature', 'زاویهٔ تابش و دما'],
          p: ['The atmosphere makes life possible. Because of the tilt of Earth’s axis, sunlight hits the tropics almost vertically and the poles at a slant; at 60° latitude the same energy spreads over about twice the area of the Equator, so the poles are cold. Other temperature controls are altitude, distance from the sea and ocean currents.',
              'هواکره حیات را ممکن می‌کند. به دلیل انحراف محور زمین، اشعهٔ خورشید به مناطق استوایی عمود و به قطب‌ها مایل می‌تابد؛ در عرض ۶۰ درجه همان انرژی روی مساحتی دو برابر ناحیهٔ استوایی پخش می‌شود و به همین دلیل قطب‌ها سردند. ارتفاع، دوری از دریا و جریان‌های دریایی نیز بر دما اثر دارند.'] },
        { h: ['Pressure, air masses and fronts', 'فشار، توده‌های هوا و جبهه‌ها'],
          p: ['Air has weight and exerts pressure. Warm air rises and creates low pressure (cyclone); cold, sinking air creates high pressure (anticyclone). Air always moves from high to low pressure – that is wind. The Equator is a low-pressure belt, the poles are high, and around 30° lies the subtropical high. An air mass is a huge body of air with uniform temperature and humidity; the boundary where two masses meet is a front (warm or cold).',
              'هوا وزن دارد و فشار وارد می‌کند. هوای گرم صعود می‌کند و کم‌فشار (سیکلون) پدید می‌آورد؛ هوای سرد فرونشین، پرفشار (آنتی‌سیکلون) می‌سازد. هوا همیشه از پرفشار به کم‌فشار حرکت می‌کند و این همان باد است. استوا کمربند کم‌فشار، قطب‌ها پرفشار و حدود عرض ۳۰ درجه، پرفشار جنب‌حاره است. تودهٔ هوا حجم وسیعی از هواست با دما و رطوبت یکسان؛ مرز میان دو تودهٔ هوای مجاور، جبهه (گرم یا سرد) نام دارد.'] },
        { h: ['Why does it rain?', 'چرا باران می‌بارد؟'],
          p: ['Rain needs two things: humid air (seas are the main source) and a lifting mechanism. Lifting happens by heating (convectional rain near the Equator), by mountains (orographic rain – that is why the northern slopes of Alborz and western Zagros are wetter than the opposite slopes), or by fronts (frontal rain of the temperate zone). Interior continents and subtropical highs get little rain.',
              'برای بارش دو عامل لازم است: هوای مرطوب (دریاها منبع اصلی رطوبت‌اند) و عامل صعود. صعود با گرم‌شدن (بارش همرفتی نزدیک استوا)، برخورد با کوه (بارش کوهستانی؛ به همین دلیل دامنه‌های شمالی البرز و غربی زاگرس مرطوب‌تر از دامنه‌های مخالف‌اند) یا جبهه‌ها (بارش جبهه‌ای در منطقهٔ معتدل) رخ می‌دهد. نواحی داخلی قاره‌ها و پرفشارهای جنب‌حاره بارش اندکی دارند.'] },
        { h: ['Köppen classification and deserts', 'طبقه‌بندی کوپن و بیابان‌ها'],
          p: ['Vladimir Köppen classified world climates by rainfall, temperature and vegetation into five main groups: A tropical (no month below 18 °C, rainforest), B dry (evaporation exceeds rain), C temperate (mild winters; e.g. Mediterranean), D continental/cold (cold winters, taiga), E polar (tundra and ice), each with sub-types. Dry areas have low, irregular rain; deserts get under 250 mm a year and can be hot or cold. Kavir is not the same as desert: it is salty ground inside a desert.',
              'ولادیمیر کوپن آب‌وهوای جهان را بر اساس سه معیار بارش، دما و پوشش گیاهی به پنج گروه اصلی تقسیم کرد: A استوایی (هیچ ماهی سردتر از ۱۸ درجه؛ جنگل بارانی)، B خشک (تبخیر بیش از بارش)، C معتدل (زمستان ملایم؛ مانند مدیترانه‌ای)، D سرد قاره‌ای (زمستان سرد؛ تایگا)، E قطبی (توندرا و یخ)، که هر یک گروه‌های فرعی دارد. مناطق خشک بارش کم و نامنظم دارند؛ بیابان‌ها کمتر از ۲۵۰ میلی‌متر بارش سالانه دارند و گرم یا سردند. کویر با بیابان فرق دارد: کویر اراضی شور و بدون قابلیت رویش در دل بیابان است.'] }
      ],
      tips: [
        ['Equator = vertical sun & low pressure; poles = slanting sun & high pressure.', 'استوا = تابش عمودی و کم‌فشار؛ قطب = تابش مایل و پرفشار.'],
        ['Wind blows from high to low pressure; front = boundary of two air masses.', 'باد از پرفشار به کم‌فشار می‌وزد؛ جبهه = مرز دو تودهٔ هوا.'],
        ['Rain needs humid air + lifting (convection, mountains, fronts).', 'بارش نیازمند هوای مرطوب + صعود (همرفتی، کوهستانی، جبهه‌ای).'],
        ['Köppen: A tropical, B dry, C temperate, D cold, E polar.', 'کوپن: A استوایی، B خشک، C معتدل، D سرد، E قطبی.'],
        ['Desert < 250 mm/yr; kavir = salty land inside a desert.', 'بیابان کمتر از ۲۵۰ میلی‌متر؛ کویر = زمین شور درون بیابان.']
      ],
      activity: {
        type: 'dnd',
        title: ['Sort the Köppen groups', 'گروه‌های کوپن را بشناس'],
        hint: ['Drag each feature or example onto its main climate group.', 'هر ویژگی یا مثال را روی گروه اقلیمی اصلی‌اش بکش.'],
        buckets: [['A – Tropical', 'A – استوایی'], ['B – Dry', 'B – خشک'], ['C – Temperate', 'C – معتدل'], ['D/E – Cold & polar', 'D/E – سرد و قطبی']],
        items: [
          { t: ['No month colder than 18 °C', 'هیچ ماهی سردتر از ۱۸ درجه'], b: 0 },
          { t: ['Rainforest of the Amazon', 'جنگل بارانی آمازون'], b: 0 },
          { t: ['Evaporation exceeds rainfall', 'تبخیر بیش از بارش'], b: 1 },
          { t: ['Sahara and Lut', 'صحرای بزرگ و لوت'], b: 1 },
          { t: ['Mediterranean climate', 'آب‌وهوای مدیترانه‌ای'], b: 2 },
          { t: ['Mild winters, four seasons', 'زمستان ملایم و چهار فصل'], b: 2 },
          { t: ['Taiga forests of Siberia', 'جنگل‌های تایگای سیبری'], b: 3 },
          { t: ['Tundra and ice caps', 'توندرا و یخ‌پهنه‌ها'], b: 3 }
        ]
      },
      quiz: [
        { q: ['Why are the poles cold?', 'چرا قطب‌ها سردند؟'],
          opts: [['They are far from the Sun', 'از خورشید دورترند'], ['Sunlight hits them at a slant and spreads over a larger area', 'اشعه مایل می‌تابد و روی مساحت بزرگ‌تری پخش می‌شود'], ['They have no atmosphere', 'هواکره ندارند'], ['They are higher', 'ارتفاع بیشتری دارند']], a: 1,
          why: ['Slanting rays deliver less energy per unit area.', 'پرتوهای مایل انرژی کمتری به هر واحد سطح می‌رسانند.'] },
        { q: ['Wind blows from…', 'باد از کجا به کجا می‌وزد؟'],
          opts: [['Low to high pressure', 'کم‌فشار به پرفشار'], ['High to low pressure', 'پرفشار به کم‌فشار'], ['Equator to poles only', 'فقط از استوا به قطب'], ['Sea to land only', 'فقط از دریا به خشکی']], a: 1,
          why: ['Air always moves from high to low pressure.', 'هوا همیشه از جایی که فشار بیشتر است به جای کم‌فشار می‌رود.'] },
        { q: ['The boundary between two adjacent air masses is called a…', 'مرز بین دو تودهٔ هوای مجاور چه نام دارد؟'],
          opts: [['Cyclone', 'سیکلون'], ['Front', 'جبهه'], ['Isobar', 'خط هم‌فشار'], ['Monsoon', 'موسمی']], a: 1,
          why: ['Fronts can be warm or cold.', 'جبهه‌ها گرم یا سرد هستند.'] },
        { q: ['Why are the northern slopes of Alborz wetter than the southern slopes?', 'چرا دامنه‌های شمالی البرز مرطوب‌تر از دامنه‌های جنوبی‌اند؟'],
          opts: [['They are lower', 'ارتفاع کمتری دارند'], ['Humid air from the Caspian is forced to rise over them (orographic rain)', 'هوای مرطوب خزر در برخورد با کوه صعود می‌کند (بارش کوهستانی)'], ['They are closer to the Equator', 'به استوا نزدیک‌ترند'], ['They face the Sun', 'رو به خورشیدند']], a: 1,
          why: ['Mountains lift humid air and cause rain on the windward side.', 'کوه هوای مرطوب را بالا می‌برد و در دامنهٔ بادگیر باران می‌بارد.'] },
        { q: ['Köppen classified climates using which three criteria?', 'کوپن آب‌وهوا را بر اساس کدام سه معیار طبقه‌بندی کرد؟'],
          opts: [['Wind, pressure, humidity', 'باد، فشار، رطوبت'], ['Rainfall, temperature, vegetation', 'بارش، دما، پوشش گیاهی'], ['Altitude, latitude, longitude', 'ارتفاع، عرض، طول'], ['Soil, rock, relief', 'خاک، سنگ، ناهمواری']], a: 1,
          why: ['The Köppen system rests on rainfall, temperature and vegetation.', 'نظام کوپن بر بارش، دما و پوشش گیاهی استوار است.'] },
        { q: ['In Köppen’s system, group B is…', 'در طبقه‌بندی کوپن گروه B کدام اقلیم است؟'],
          opts: [['Tropical', 'استوایی'], ['Dry', 'خشک'], ['Temperate', 'معتدل'], ['Polar', 'قطبی']], a: 1,
          why: ['A tropical, B dry, C temperate, D cold, E polar.', 'A استوایی، B خشک، C معتدل، D سرد، E قطبی.'] },
        { q: ['What is the difference between a desert (biyaban) and a kavir?', 'تفاوت بیابان و کویر چیست؟'],
          opts: [['They are the same', 'هیچ تفاوتی ندارند'], ['A kavir is salty ground within a desert', 'کویر اراضی شور درون بیابان است'], ['A desert is always sandy', 'بیابان همیشه شنی است'], ['A kavir is colder', 'کویر سردتر است']], a: 1,
          why: ['A desert may or may not contain a kavir.', 'ممکن است در بیابانی کویر وجود داشته باشد یا نداشته باشد.'] }
      ]
    },
    /* ---------------- درس ۴ ---------------- */
    {
      id: 'l4', minutes: 11,
      title: ['Landforms and the shape of the land', 'ناهمواری‌ها و اشکال زمین'],
      desc: ['Chapter 2 · Weathering, erosion and the landforms of mountains, deserts and coasts; topographic maps.', 'فصل ۲ · هوازدگی، فرسایش و اشکال زمین در کوهستان، بیابان و ساحل؛ نقشهٔ توپوگرافی.'],
      learn: [
        { h: ['Weathering and erosion', 'هوازدگی و فرسایش'],
          p: ['Internal forces (plate movement, volcanoes) build relief; external forces wear it down. Weathering breaks rocks in place – physically (day/night and seasonal temperature change, frost in cracks) or chemically (oxygen, water, acids). Erosion is the removal of particles and their transport by water, wind, ice or waves in three stages: detachment, transport and deposition. Geomorphology is the branch of physical geography that studies landforms.',
              'نیروهای درونی (حرکت صفحات، آتشفشان) ناهمواری می‌سازند و عوامل بیرونی آن را فرسوده می‌کنند. هوازدگی خردشدن سنگ در جای خود است: فیزیکی (اختلاف دمای شب و روز و فصل‌ها، یخ‌بستن آب در شکاف‌ها) یا شیمیایی (اکسیژن، آب، اسیدها). فرسایش، جداشدن ذرات و جابه‌جایی آن‌ها توسط آب، باد، یخ یا موج در سه مرحلهٔ کندن (حفر)، حمل و رسوب‌گذاری است. ژئومورفولوژی شاخه‌ای از جغرافیای طبیعی است که چگونگی پیدایش اشکال زمین را بررسی می‌کند.'] },
        { h: ['Mountain landforms', 'اشکال کوهستانی'],
          p: ['In mountains running water and glaciers are the main sculptors: V-shaped river valleys, U-shaped glacial valleys and cirques. Where soluble rocks such as limestone and gypsum exist, water dissolves them into karst features – caves, sinkholes, stalactites and stalagmites (Ali-Sadr cave in Hamedan is one of Iran’s important water caves).',
              'در کوهستان‌ها آب‌های جاری و یخچال‌ها دو عامل مهم فرسایش‌اند: دره‌های V شکل رودخانه‌ای، دره‌های U شکل یخچالی و سیرک‌ها. در جایی که سنگ‌های حل‌شدنی مانند آهک و گچ وجود دارد، آب آن‌ها را حل می‌کند و اشکال آهکی (کارستی) پدید می‌آید: غار، فروچاله، استالاکتیت و استالاگمیت (غار علی‌صدر همدان از مهم‌ترین غارهای آبی ایران است).'] },
        { h: ['Desert and coastal landforms', 'اشکال بیابانی و ساحلی'],
          p: ['In deserts wind is the main agent. Erosional (excavation) forms: desert pavement, wind hollows, yardangs/kaluts (Lut) and mushroom rocks; depositional forms: sand dunes such as nebkha, seif and barchan. Coasts are the contact of land and sea: low sandy coasts and rocky coasts. Waves carve sea caves, arches and stacks, and build beaches, spits and lagoons.',
              'در بیابان‌ها باد عامل اصلی است. اشکال کاوشی: سنگ‌فرش بیابانی، چالهٔ بادی، کلوت‌ها (لوت) و سنگ‌های قارچی؛ اشکال تراکمی: تپه‌های ماسه‌ای مانند نبکا، سیف و برخان. ساحل محل تماس خشکی و دریاست: سواحل پست ماسه‌ای و سواحل صخره‌ای. امواج، غار دریایی، طاق و ستون‌های سنگی می‌کنند و ساحل ماسه‌ای، زبانهٔ ماسه‌ای و مرداب ساحلی می‌سازند.'] },
        { h: ['Reading a topographic map', 'خواندن نقشهٔ توپوگرافی'],
          p: ['A topographic map shows relief with contour lines – lines joining points of equal elevation. Close contours mean a steep slope, wide-spaced contours a gentle slope; closed circles show a hill or peak, and V-shaped contours pointing uphill show a valley.',
              'نقشهٔ توپوگرافی، پستی و بلندی زمین را با منحنی‌های میزان نشان می‌دهد؛ خطوطی که نقاط با ارتفاع یکسان را به هم وصل می‌کنند. منحنی‌های نزدیک به هم یعنی شیب تند و منحنی‌های دور از هم یعنی شیب ملایم؛ دایره‌های بسته، تپه یا قله را نشان می‌دهند و منحنی‌های V شکل رو به بالادست، دره را.'] }
      ],
      tips: [
        ['Weathering = breaking in place; erosion = detachment + transport + deposition.', 'هوازدگی = خردشدن در جا؛ فرسایش = کندن + حمل + رسوب‌گذاری.'],
        ['Karst = dissolved limestone/gypsum: caves, stalactites (Ali-Sadr).', 'کارست = حل‌شدن آهک و گچ: غار، استالاکتیت (علی‌صدر).'],
        ['Deserts: kaluts & mushroom rocks (erosion), nebkha/seif/barchan (deposition).', 'بیابان: کلوت و سنگ قارچی (کاوشی)، نبکا/سیف/برخان (تراکمی).'],
        ['Contour lines join equal elevations; close lines = steep slope.', 'منحنی میزان نقاط هم‌ارتفاع را وصل می‌کند؛ خطوط نزدیک = شیب تند.']
      ],
      activity: {
        type: 'dnd',
        title: ['Where does each landform belong?', 'هر شکل زمین به کدام ناحیه تعلق دارد؟'],
        hint: ['Sort the landforms into mountain, desert or coastal environments.', 'اشکال زمین را در محیط کوهستانی، بیابانی یا ساحلی قرار بده.'],
        buckets: [['Mountain', 'کوهستان'], ['Desert', 'بیابان'], ['Coast', 'ساحل']],
        items: [
          { t: ['U-shaped glacial valley', 'درهٔ U شکل یخچالی'], b: 0 },
          { t: ['Stalactite in a limestone cave', 'استالاکتیت در غار آهکی'], b: 0 },
          { t: ['Cirque', 'سیرک یخچالی'], b: 0 },
          { t: ['Kaluts of Lut', 'کلوت‌های لوت'], b: 1 },
          { t: ['Barchan dune', 'تپهٔ برخان'], b: 1 },
          { t: ['Mushroom rock', 'سنگ قارچی'], b: 1 },
          { t: ['Sea arch and stack', 'طاق و ستون دریایی'], b: 2 },
          { t: ['Sand spit and lagoon', 'زبانهٔ ماسه‌ای و مرداب ساحلی'], b: 2 }
        ]
      },
      quiz: [
        { q: ['Breaking of rocks in place by temperature change or frost is…', 'خردشدن سنگ در جای خود بر اثر تغییر دما یا یخبندان چه نام دارد؟'],
          opts: [['Erosion', 'فرسایش'], ['Physical weathering', 'هوازدگی فیزیکی'], ['Deposition', 'رسوب‌گذاری'], ['Folding', 'چین‌خوردگی']], a: 1,
          why: ['Weathering happens in place; erosion moves material.', 'هوازدگی در جا رخ می‌دهد؛ فرسایش مواد را جابه‌جا می‌کند.'] },
        { q: ['The three stages of erosion are…', 'سه مرحلهٔ فرسایش کدام‌اند؟'],
          opts: [['Heating, cooling, cracking', 'گرم‌شدن، سردشدن، ترک‌خوردن'], ['Detachment, transport, deposition', 'کندن، حمل، رسوب‌گذاری'], ['Folding, faulting, uplift', 'چین‌خوردگی، گسلش، بالاآمدن'], ['Rain, flood, drought', 'باران، سیل، خشکسالی']], a: 1,
          why: ['Erosion detaches, carries and finally deposits particles.', 'فرسایش ذرات را می‌کند، حمل می‌کند و سرانجام رسوب می‌دهد.'] },
        { q: ['Ali-Sadr cave in Hamedan is an example of…', 'غار علی‌صدر همدان نمونهٔ کدام اشکال است؟'],
          opts: [['Glacial forms', 'اشکال یخچالی'], ['Karst (limestone) forms', 'اشکال آهکی (کارستی)'], ['Wind forms', 'اشکال بادی'], ['Coastal forms', 'اشکال ساحلی']], a: 1,
          why: ['Water dissolving limestone creates caves and stalactites.', 'حل‌شدن آهک توسط آب، غار و استالاکتیت می‌سازد.'] },
        { q: ['Kaluts of the Lut desert are formed mainly by…', 'کلوت‌های بیابان لوت بیشتر حاصل کدام عامل‌اند؟'],
          opts: [['Glaciers', 'یخچال'], ['Wind (and water) erosion', 'فرسایش بادی (و آبی)'], ['Volcanoes', 'آتشفشان'], ['Sea waves', 'امواج دریا']], a: 1,
          why: ['Kaluts are excavation forms of wind–water erosion in dry areas.', 'کلوت‌ها اشکال کاوشی فرسایش بادی–آبی در مناطق خشک‌اند.'] },
        { q: ['Nebkha, seif and barchan are types of…', 'نبکا، سیف و برخان انواع چه چیزی هستند؟'],
          opts: [['Sea caves', 'غار دریایی'], ['Sand dunes', 'تپه‌های ماسه‌ای'], ['Glacial valleys', 'دره‌های یخچالی'], ['Karst springs', 'چشمه‌های کارستی']], a: 1,
          why: ['They are depositional dune forms built by wind.', 'این‌ها اشکال تراکمی تپه‌های ماسه‌ای بادی‌اند.'] },
        { q: ['On a topographic map, closely spaced contour lines show…', 'در نقشهٔ توپوگرافی، منحنی‌های میزان نزدیک به هم نشانهٔ چیست؟'],
          opts: [['A gentle slope', 'شیب ملایم'], ['A steep slope', 'شیب تند'], ['A lake', 'دریاچه'], ['A road', 'جاده']], a: 1,
          why: ['The closer the contours, the steeper the land.', 'هرچه منحنی‌ها نزدیک‌تر باشند، شیب تندتر است.'] }
      ]
    },
    /* ---------------- درس ۵ ---------------- */
    {
      id: 'l5', minutes: 11,
      title: ['Biological regions (biomes)', 'نواحی زیستی'],
      desc: ['Chapter 2 · Biosphere, ecosystems, biomes and the challenges of deserts, coasts and mountains.', 'فصل ۲ · زیست‌کره، بوم‌سازگان، زیست‌بوم‌ها و چالش‌های بیابان، ساحل و کوهستان.'],
      learn: [
        { h: ['Biosphere, ecosystem, biome', 'زیست‌کره، بوم‌سازگان، زیست‌بوم'],
          p: ['The biosphere is the part of Earth with living things: plants, animals and humans. An ecosystem has living parts and non-living parts (water, soil, air); plants are the only producers because they photosynthesise, so all other life depends on them. A biome is a vast geographic region with similar climate, vegetation and animals; the biologist-geographer Goodie’s classification, based on mean annual temperature and rainfall, gives eight biomes: tropical rainforest, savanna, subtropical desert, temperate grassland/cold desert, Mediterranean shrubland, temperate deciduous forest, taiga and tundra.',
              'زیست‌کره (بیوسفر) بخشی از زمین است که موجودات زنده – گیاهان، جانوران و انسان – در آن زندگی می‌کنند. هر بوم‌سازگان (اکوسیستم) دو بخش زنده و غیرزنده (آب، خاک، هوا) دارد؛ گیاهان تنها تولیدکننده‌اند زیرا با فتوسنتز غذا می‌سازند و حیات دیگر موجودات به آن‌ها وابسته است. زیست‌بوم ناحیهٔ وسیع جغرافیایی با آب‌وهوا، پوشش گیاهی و جانوران مشابه است؛ طبقه‌بندی گودی بر اساس میانگین دما و بارش سالانه، هشت زیست‌بوم را نشان می‌دهد: جنگل بارانی استوایی، ساوان، بیابان‌های جنب‌مداری، علفزار معتدل و بیابان سرد، بیشه‌زار مدیترانه‌ای، جنگل برگ‌ریز معتدل، تایگا و توندرا.'] },
        { h: ['Productivity of biomes', 'تولید مادهٔ آلی در زیست‌بوم‌ها'],
          p: ['Moving from the Equator to the poles, vegetation becomes shorter and sparser. Where plants grow faster, more organic matter is produced: tropical rainforests are the most productive, tundra and deserts the poorest. Solar energy received per square metre is far higher in the tropics than near the poles.',
              'با حرکت از استوا به سمت قطب، پوشش گیاهی کوتاه‌تر و تنک‌تر می‌شود. هرچه رشد گیاهان سریع‌تر باشد، مادهٔ آلی بیشتری تولید می‌شود: جنگل‌های بارانی استوایی پرتولیدترین و توندرا و بیابان‌ها فقیرترین زیست‌بوم‌هایند. انرژی خورشیدی دریافتی در هر مترمربع در مناطق استوایی بسیار بیشتر از نواحی نزدیک قطب است.'] },
        { h: ['Humans and fragile regions', 'انسان و نواحی حساس'],
          p: ['Humans have altered the biosphere. Desertification – the spread of deserts through overgrazing, cutting shrubs, deep wells and land-use change – is a major concern. Coasts are threatened by sea-level rise from global warming, storms and tsunamis, pollution and dense settlement; protection uses sea walls, mangrove planting and controlled building. Mountains suffer from thin air, cold, avalanches, active faults and landslides; unplanned construction destroys slope vegetation.',
              'انسان زیست‌کره را دگرگون کرده است. بیابان‌زایی یعنی گسترش بیابان‌ها بر اثر چرای بی‌رویه، بوته‌کنی، چاه‌های عمیق و تغییر کاربری زمین، از نگرانی‌های مهم است. سواحل با بالاآمدن سطح آب دریا ناشی از گرمایش زمین، توفان و سونامی، آلودگی و تمرکز جمعیت تهدید می‌شوند؛ دیوارهای ساحلی، کاشت حرا و کنترل ساخت‌وساز راه‌های حفاظت‌اند. کوهستان‌ها با کمبود اکسیژن، سرما، بهمن، گسل‌های فعال و زمین‌لغزش روبه‌رو هستند و ساخت‌وسازهای غیراصولی پوشش گیاهی دامنه‌ها را از بین می‌برد.'] },
        { h: ['Case study: Nepal, a mountain country', 'مطالعهٔ موردی: نپال، کشوری کوهستانی'],
          p: ['Nepal holds eight of the world’s highest peaks including Everest. Its relief ranges from the Himalaya in the north to subtropical lowlands in the south. Rice is grown on terraces, plus maize and beans; Kathmandu is the capital of the federal republic. Most people are Hindu, followed by Buddhists and Muslims; tourism and handicrafts such as wood carving support the economy.',
              'نپال هشت قله از بلندترین قله‌های جهان از جمله اورست را در خود جای داده است. ناهمواری‌های آن از هیمالیا در شمال تا سرزمین‌های نیمه‌گرمسیری در جنوب امتداد دارد. برنج به‌صورت تراس‌بندی کشت می‌شود و ذرت و لوبیا نیز رواج دارد؛ کاتماندو پایتخت جمهوری فدرال نپال است. بیشتر مردم هندو و پس از آن بودایی و مسلمان‌اند؛ گردشگری و صنایع دستی مانند حکاکی روی چوب پشتوانهٔ اقتصادند.'] }
      ],
      tips: [
        ['Plants are the only producers in an ecosystem (photosynthesis).', 'گیاهان تنها تولیدکنندگان بوم‌سازگان‌اند (فتوسنتز).'],
        ['Goodie’s eight biomes are based on mean annual temperature and rainfall.', 'هشت زیست‌بوم گودی بر اساس میانگین دما و بارش سالانه است.'],
        ['Rainforest = most productive; tundra & desert = least.', 'جنگل بارانی = پرتولیدترین؛ توندرا و بیابان = کم‌تولیدترین.'],
        ['Desertification = spread of deserts by human misuse.', 'بیابان‌زایی = گسترش بیابان بر اثر بهره‌برداری نادرست انسان.'],
        ['Nepal: Everest, terraced rice, Kathmandu, mostly Hindu.', 'نپال: اورست، برنج تراسی، کاتماندو، اکثریت هندو.']
      ],
      activity: {
        type: 'mapfind',
        title: ['Countries of famous biomes', 'کشورهای زیست‌بوم‌های معروف'],
        hint: ['Find: Brazil (rainforest), Kenya (savanna), Algeria (subtropical desert), Mongolia (cold desert/steppe), Italy (Mediterranean), Russia (taiga), Canada (tundra), Nepal (mountain case study).',
               'پیدا کن: برزیل (جنگل بارانی)، کنیا (ساوان)، الجزایر (بیابان جنب‌مداری)، مغولستان (استپ و بیابان سرد)، ایتالیا (مدیترانه‌ای)، روسیه (تایگا)، کانادا (توندرا)، نپال (مطالعهٔ موردی کوهستان).'],
        targets: ['BR', 'KE', 'DZ', 'MN', 'IT', 'RU', 'CA', 'NP'],
        bounds: [[-45, -140], [75, 170]]
      },
      quiz: [
        { q: ['Which organisms are the only producers in an ecosystem?', 'تنها موجودات تولیدکننده در یک بوم‌سازگان کدام‌اند؟'],
          opts: [['Animals', 'جانوران'], ['Plants', 'گیاهان'], ['Humans', 'انسان'], ['Fungi', 'قارچ‌ها']], a: 1,
          why: ['Plants make food by photosynthesis.', 'گیاهان با فتوسنتز غذا می‌سازند.'] },
        { q: ['Goodie divided the biosphere into how many biomes?', 'گودی زیست‌بوم‌ها را به چند گروه محدود کرده است؟'],
          opts: [['Four', 'چهار'], ['Six', 'شش'], ['Eight', 'هشت'], ['Twelve', 'دوازده']], a: 2,
          why: ['Eight biomes, based on mean annual temperature and rainfall.', 'هشت زیست‌بوم بر اساس میانگین دما و بارش سالانه.'] },
        { q: ['Which biome produces the most organic matter?', 'کدام زیست‌بوم بیشترین مادهٔ آلی را تولید می‌کند؟'],
          opts: [['Tundra', 'توندرا'], ['Tropical rainforest', 'جنگل بارانی استوایی'], ['Subtropical desert', 'بیابان جنب‌مداری'], ['Taiga', 'تایگا']], a: 1,
          why: ['Fast plant growth in warm, wet conditions.', 'رشد سریع گیاهان در شرایط گرم و مرطوب.'] },
        { q: ['Desertification means…', 'بیابان‌زایی یعنی…'],
          opts: [['Turning deserts into farmland', 'تبدیل بیابان به زمین کشاورزی'], ['The spread of deserts and turning more areas into desert', 'گسترش بیابان‌ها و تبدیل مناطق بیشتر به بیابان'], ['Planting trees in deserts', 'درخت‌کاری در بیابان'], ['Studying desert plants', 'مطالعهٔ گیاهان بیابانی']], a: 1,
          why: ['Overgrazing, shrub cutting and deep wells drive it.', 'چرای بی‌رویه، بوته‌کنی و چاه‌های عمیق عامل آن‌اند.'] },
        { q: ['Which is a threat to coastal regions mentioned in the book?', 'کدام مورد از تهدیدهای نواحی ساحلی است؟'],
          opts: [['Avalanches', 'بهمن'], ['Sea-level rise from global warming', 'بالاآمدن سطح دریا بر اثر گرمایش زمین'], ['Thin air', 'کمبود اکسیژن'], ['Frost in cracks', 'یخ‌زدن آب در شکاف‌ها']], a: 1,
          why: ['Warming raises sea level; storms and tsunamis add to it.', 'گرمایش زمین سطح دریا را بالا می‌برد؛ توفان و سونامی هم تهدیدند.'] },
        { q: ['The capital of Nepal is…', 'پایتخت نپال کدام شهر است؟'],
          opts: [['Thimphu', 'تیمفو'], ['Kathmandu', 'کاتماندو'], ['Lhasa', 'لهاسا'], ['Dhaka', 'داکا']], a: 1,
          why: ['Kathmandu is the capital of the federal republic of Nepal.', 'کاتماندو پایتخت جمهوری فدرال نپال است.'] }
      ]
    },
    /* ---------------- درس ۶ ---------------- */
    {
      id: 'l6', minutes: 12,
      title: ['Cultural regions', 'نواحی فرهنگی'],
      desc: ['Chapter 3 · Language families, religions, the six world cultural realms and cultural diffusion.', 'فصل ۳ · خانواده‌های زبانی، ادیان، شش قلمرو فرهنگی جهان و پخش فرهنگی.'],
      learn: [
        { h: ['What is a cultural region?', 'ناحیهٔ فرهنگی چیست؟'],
          p: ['Culture is the shared way of life of a society (symbols, norms, values, beliefs). A cultural region is a part of the Earth where a particular culture – architecture, beliefs, use of the environment, daily lifestyle, food, dress – is dominant and separates it from other regions. Studying cultural regions is a main topic of cultural geography (Carl Sauer: cultural landscape; Hägerstrand: cultural diffusion).',
              'فرهنگ شیوهٔ مشترک زندگی یک جامعه است (نمادها، هنجارها، ارزش‌ها و عقاید). ناحیهٔ فرهنگی بخشی از سطح زمین است که در آن فرهنگی ویژه – معماری، عقاید، نوع بهره‌برداری از محیط، سبک زندگی روزانه، غذا، لباس – غالب است و آن را از نواحی دیگر جدا می‌کند. مطالعهٔ نواحی فرهنگی از مهم‌ترین موضوعات جغرافیای فرهنگی است (کارل ساوئر: چشم‌انداز فرهنگی؛ هاگراشتراند: پخش فرهنگی).'] },
        { h: ['Language regions', 'نواحی زبانی'],
          p: ['A language family is a large group of languages with one root. The three biggest: Indo-European – the largest and most widespread, spoken by more than half of humanity (English, Spanish, Russian, Hindi, Persian…); Sino-Tibetan – second by speakers, in East Asia (Mandarin Chinese is its best-known branch); Afro-Asiatic (Hamito-Semitic) – Arabic, Hebrew, languages of North Africa. Wars, trade and migration spread languages; Quebec (French in Canada) and Wales (Welsh) show efforts to preserve minority languages, and many small languages are endangered.',
              'خانوادهٔ زبانی گروه بزرگی از زبان‌هاست که یک ریشهٔ اصلی دارند. سه خانوادهٔ مهم: هندواروپایی – بزرگ‌ترین و گسترده‌ترین که بیش از نیمی از مردم جهان به آن سخن می‌گویند (انگلیسی، اسپانیایی، روسی، هندی، فارسی…)؛ چینی–تبتی – دومین از نظر سخنگو، در آسیای شرقی (ماندارین چینی معروف‌ترین شاخهٔ آن)؛ حامی–سامی – عربی، عبری و زبان‌های شمال افریقا. جنگ، تجارت و مهاجرت زبان‌ها را گسترش داده؛ کبک (فرانسوی در کانادا) و ولز (زبان ولزی) نمونهٔ تلاش برای حفظ زبان‌های اقلیت‌اند و بسیاری از زبان‌های کوچک در خطر انقراض‌اند.'] },
        { h: ['Religious regions and the six cultural realms', 'نواحی دینی و شش قلمرو فرهنگی'],
          p: ['Religion shapes laws, ethics, rituals and architecture. More than 1.5 billion people are Muslims (Shia and Sunni), spread across Asia, Africa and beyond. One classification divides the world into six broad cultural realms: (1) Western/European – Latin-based languages, Christianity (Catholic & Protestant), high industrialisation and secularism; (2) Slavic–Orthodox – Russia and eastern/central Europe, Orthodox Christianity, legacy of communism; (3) Islamic – Asia and North Africa plus SE Asia (Indonesia, Malaysia), mosques, shared laws and beliefs; (4) Sub-Saharan African – black peoples, tribal cultures and religions influenced by colonial-era Christianity, many language families; (5) South & East Asian – Hinduism in India, Buddhism in Japan and Korea, monsoon rice culture, birthplace of the Chinese and Indian civilisations; (6) Latin American – Spanish and Portuguese colonial languages, Catholicism mixed with native rites.',
              'دین بر قوانین، اخلاق، آیین‌ها و معماری اثر می‌گذارد. بیش از یک‌ونیم میلیارد نفر از مردم جهان مسلمان‌اند (تشیع و تسنن) و در آسیا، افریقا و سایر قاره‌ها پراکنده‌اند. در یک تقسیم‌بندی، جهان به شش قلمرو وسیع فرهنگی تقسیم شده است: ۱) اروپایی/غربی – غلبهٔ زبان‌های لاتین، مسیحیت (کاتولیک و پروتستان)، صنعتی‌شدن بالا و سکولاریسم؛ ۲) اسلاو–ارتدوکس – روسیه و اروپای شرقی و مرکزی، مسیحیت ارتدوکس، میراث کمونیسم و ماده‌گرایی؛ ۳) اسلام – قلمرو وسیعی از آسیا و شمال افریقا و نیز اندونزی و مالزی؛ مساجد، قوانین و باورهای مشترک؛ ۴) افریقای جنوب صحرا – سیاه‌پوستان، فرهنگ‌ها و ادیان قبیله‌ای متأثر از مسیحیت دوران استعمار، خانواده‌های زبانی متعدد؛ ۵) جنوب و شرق آسیا – هندوئیسم در هند، بودایی در ژاپن و کره، کشت برنج موسمی، خاستگاه تمدن‌های چین و هند؛ ۶) امریکای لاتین – زبان‌های استعمارگران اسپانیایی و پرتغالی، کاتولیک آمیخته با مذاهب بومی.'] },
        { h: ['Cultural diffusion', 'پخش فرهنگی'],
          p: ['Diffusion is the process by which a phenomenon – language, religion, ideas, tools, clothing, even disease – spreads from one place to others. Ancient inventions (farming, writing, metal smelting) spread from their hearths; the Silk Road carried goods and ideas; Islam spread from its hearth across three continents (Alhambra in Spain). Diffusion happens by direct contact of people (migration, trade, tourism) or indirectly through media and the ICT revolution, which today dominates and shapes tastes and lifestyles.',
              'پخش یا انتشار فرایندی است که طی آن یک پدیده – زبان، مذهب، افکار، ابزار، لباس و حتی بیماری – از یک مکان به سایر مکان‌ها گسترش می‌یابد. ابداعات کهن (کشاورزی، خط، ذوب فلزات) از خاستگاه خود پخش شدند؛ جادهٔ ابریشم کالا و اندیشه را جابه‌جا کرد؛ اسلام از کانون خود در سه قاره گسترش یافت (قصر الحمرا در اسپانیا). پخش فرهنگی با تماس مستقیم مردم (مهاجرت، تجارت، گردشگری) یا غیرمستقیم از راه رسانه‌ها و انقلاب فناوری اطلاعات رخ می‌دهد که امروزه نوع غالب است و علائق و سبک زندگی را تغییر می‌دهد.'] }
      ],
      tips: [
        ['Indo-European = largest language family (>½ of humanity); Sino-Tibetan = 2nd.', 'هندواروپایی = بزرگ‌ترین خانوادهٔ زبانی (بیش از نیمی از مردم)؛ چینی–تبتی = دوم.'],
        ['Persian, English, Hindi and Russian share an Indo-European root.', 'فارسی، انگلیسی، هندی و روسی ریشهٔ هندواروپایی مشترک دارند.'],
        ['Six realms: Western, Slavic-Orthodox, Islamic, Sub-Saharan, South/East Asian, Latin American.', 'شش قلمرو: غربی، اسلاو–ارتدوکس، اسلام، افریقای جنوب صحرا، جنوب و شرق آسیا، امریکای لاتین.'],
        ['Over 1.5 billion Muslims worldwide.', 'بیش از ۱٫۵ میلیارد مسلمان در جهان.'],
        ['Diffusion: direct contact vs. indirect (media, ICT) – indirect dominates today.', 'پخش فرهنگی: مستقیم یا غیرمستقیم (رسانه، فناوری) – امروز نوع غیرمستقیم غالب است.']
      ],
      activity: {
        type: 'mapfind',
        title: ['One country in each cultural realm', 'یک کشور از هر قلمرو فرهنگی'],
        hint: ['Find France (Western), Russia (Slavic-Orthodox), Indonesia (Islamic), Nigeria (Sub-Saharan), India (South & East Asia), Brazil (Latin America) and Iran (Islamic realm, Persian – Indo-European).',
               'پیدا کن: فرانسه (غربی)، روسیه (اسلاو–ارتدوکس)، اندونزی (اسلام)، نیجریه (افریقای جنوب صحرا)، هند (جنوب و شرق آسیا)، برزیل (امریکای لاتین) و ایران (قلمرو اسلام، زبان فارسیِ هندواروپایی).'],
        targets: ['FR', 'RU', 'ID', 'NG', 'IN', 'BR', 'IR'],
        bounds: [[-45, -140], [75, 170]]
      },
      quiz: [
        { q: ['The largest and most widespread language family is…', 'بزرگ‌ترین و گسترده‌ترین خانوادهٔ زبانی جهان کدام است؟'],
          opts: [['Sino-Tibetan', 'چینی–تبتی'], ['Indo-European', 'هندواروپایی'], ['Afro-Asiatic', 'حامی–سامی'], ['Altaic', 'آلتایی']], a: 1,
          why: ['More than half of the world speaks an Indo-European language.', 'بیش از نیمی از مردم جهان به زبانی هندواروپایی سخن می‌گویند.'] },
        { q: ['Mandarin Chinese belongs to which family?', 'ماندارین چینی به کدام خانوادهٔ زبانی تعلق دارد؟'],
          opts: [['Indo-European', 'هندواروپایی'], ['Sino-Tibetan', 'چینی–تبتی'], ['Semitic', 'سامی'], ['Uralic', 'اورالی']], a: 1,
          why: ['Sino-Tibetan is the second family by number of speakers.', 'چینی–تبتی دومین خانوادهٔ بزرگ از نظر تعداد سخنگوست.'] },
        { q: ['Arabic and Hebrew are languages of the…', 'عربی و عبری زبان‌های کدام قوم/خانواده‌اند؟'],
          opts: [['Slavic peoples', 'اقوام اسلاو'], ['Semitic peoples', 'قوم سامی'], ['Latin peoples', 'اقوام لاتین'], ['Turkic peoples', 'اقوام ترک']], a: 1,
          why: ['Semitic = Arabs and Jews; Hamitic = some peoples of North Africa.', 'سامی = عرب و یهود؛ حامی = برخی مردم شمال افریقا.'] },
        { q: ['Which cultural realm is marked by Spanish/Portuguese and Catholicism mixed with native rites?', 'کدام قلمرو فرهنگی با زبان‌های اسپانیایی/پرتغالی و کاتولیک آمیخته با مذاهب بومی شناخته می‌شود؟'],
          opts: [['Slavic–Orthodox', 'اسلاو–ارتدوکس'], ['Latin American', 'امریکای لاتین'], ['Islamic', 'اسلام'], ['Sub-Saharan African', 'افریقای جنوب صحرا']], a: 1,
          why: ['Latin America inherited the colonisers’ languages and religion.', 'امریکای لاتین زبان و دین استعمارگران را به ارث برده است.'] },
        { q: ['Which two Asian countries are named in the book as Muslim lands of South-East Asia?', 'کدام دو کشور جنوب‌شرق آسیا در کتاب جزء قلمرو اسلام نام برده شده‌اند؟'],
          opts: [['Japan and Korea', 'ژاپن و کره'], ['Indonesia and Malaysia', 'اندونزی و مالزی'], ['Thailand and Vietnam', 'تایلند و ویتنام'], ['India and Nepal', 'هند و نپال']], a: 1,
          why: ['Islam spread to Indonesia and Malaysia in South-East Asia.', 'اسلام در جنوب‌شرق آسیا به اندونزی و مالزی گسترش یافت.'] },
        { q: ['A pizza shop in Japan or karate in Iran are examples of…', 'پیتزافروشی در ژاپن یا کاراته در ایران نمونهٔ چیست؟'],
          opts: [['Regionalisation', 'ناحیه‌بندی'], ['Cultural diffusion', 'پخش فرهنگی'], ['Desertification', 'بیابان‌زایی'], ['Federalism', 'فدرالیسم']], a: 1,
          why: ['Cultural traits spread from their hearth to other places.', 'پدیده‌های فرهنگی از خاستگاه خود به مکان‌های دیگر منتقل می‌شوند.'] },
        { q: ['In Quebec, Canada, the official language of the province is…', 'زبان رسمی ایالت کبک کانادا چیست؟'],
          opts: [['English', 'انگلیسی'], ['French', 'فرانسوی'], ['Spanish', 'اسپانیایی'], ['Welsh', 'ولزی']], a: 1,
          why: ['Quebec promotes French although Canada is English-speaking.', 'کبک با وجود انگلیسی‌زبان بودن کانادا، زبان فرانسوی را ترویج می‌کند.'] }
      ]
    },
    /* ---------------- درس ۷ ---------------- */
    {
      id: 'l7', minutes: 12,
      title: ['Economic regions: agriculture and industry', 'نواحی اقتصادی (کشاورزی و صنعت)'],
      desc: ['Chapter 3 · Four types of economic activity, subsistence vs. commercial farming, plantations, industry and high-tech.', 'فصل ۳ · چهار نوع فعالیت اقتصادی، کشاورزی معیشتی و تجاری، پلانتیشن، صنعت و صنایع های‌تک.'],
      learn: [
        { h: ['Four types of economic activity', 'چهار نوع فعالیت اقتصادی'],
          p: ['Economic activity = production, consumption and exchange of goods and services. Formerly three sectors; since the 1980s a fourth was added. Primary: extracting raw materials from land or sea – farming, herding, fishing, forestry, mining. Secondary: transforming raw materials into goods – industry and construction. Tertiary: services – trade, transport, education, health, tourism. Quaternary: knowledge-based – research, information technology, high-tech.',
              'فعالیت اقتصادی یعنی تولید، مصرف و مبادلهٔ کالا و خدمات. در گذشته سه بخش بود و از دههٔ ۱۹۸۰ بخش چهارم افزوده شد. نوع اول: استخراج و به‌دست‌آوردن مواد خام از زمین یا دریا – کشاورزی، دامپروری، صید ماهی، جنگل‌داری، معدن. نوع دوم: تبدیل مواد اولیه به کالا – صنعت و ساختمان. نوع سوم: خدمات – تجارت، حمل‌ونقل، آموزش، بهداشت، گردشگری. نوع چهارم: دانش‌بنیان – پژوهش، فناوری اطلاعات، صنایع پیشرفته.'] },
        { h: ['Subsistence and commercial farming', 'کشاورزی معیشتی و تجاری'],
          p: ['Subsistence farming feeds the farmer’s own family: shifting cultivation with burning in tropical forests, nomadic herding in dry Asia and Africa, intensive rice farming in monsoon Asia. Commercial farming is for the market: grain farming (wheat, maize) on the plains of the USA, Canada, Argentina, Australia; livestock ranching (cattle and sheep in Australia, New Zealand, Argentina); Mediterranean farming (olives, grapes, citrus); dairying near cities; and plantations.',
              'کشاورزی معیشتی برای تأمین غذای خانوادهٔ کشاورز است: کشت جابه‌جایی با سوزاندن پوشش گیاهی در نواحی استوایی، دامداری کوچ‌رو در نواحی خشک آسیا و افریقا، کشت متراکم برنج در آسیای موسمی. کشاورزی تجاری برای فروش در بازار است: کشت غلات (گندم، ذرت) در دشت‌های امریکا، کانادا، آرژانتین و استرالیا؛ دامداری مزرعه‌ای (گاو و گوسفند در استرالیا، زلاندنو، آرژانتین)؛ کشاورزی مدیترانه‌ای (زیتون، انگور، مرکبات)؛ دامداری شیری نزدیک شهرها؛ و پلانتیشن.'] },
        { h: ['Cereals and plantations', 'غلات و پلانتیشن'],
          p: ['Cereals – wheat, rice, maize, barley – are the staple food of most people, especially in Asia and Africa. The Green Revolution (machines, improved seeds, chemical fertilisers) helped countries such as India and Pakistan reach self-sufficiency in rice; China is the world’s top wheat producer and in 2015 Iran ranked 11th with about 14 million tonnes. Plantations are vast single-crop commercial farms (coffee, bananas, sugar cane, cotton) set up by Europeans in the Americas, once worked by slaves and today mostly owned by multinational companies.',
              'غلات – گندم، برنج، ذرت، جو – غذای اصلی بیشتر مردم جهان به‌ویژه در آسیا و افریقا هستند. انقلاب سبز (ماشین‌آلات، بذر اصلاح‌شده، کود شیمیایی) به کشورهایی مانند هند و پاکستان کمک کرد در تولید برنج خودکفا شوند؛ چین بزرگ‌ترین تولیدکنندهٔ گندم جهان است و ایران در سال ۲۰۱۵ با حدود ۱۴ میلیون تن، یازدهمین تولیدکنندهٔ گندم بود. پلانتیشن مزرعهٔ تجاری وسیع تک‌محصولی (قهوه، موز، نیشکر، پنبه) است که اروپاییان در قارهٔ امریکا ایجاد کردند، زمانی با کار بردگان اداره می‌شد و امروز بیشتر در مالکیت شرکت‌های چندملیتی است.'] },
        { h: ['Industrial regions and high-tech', 'نواحی صنعتی و صنایع پیشرفته'],
          p: ['Industries include textiles and leather, food, wood and paper, chemicals, metals, machinery and electronics. Traditional industrial regions grew near coal, iron and ports (western Europe, north-east USA). High-tech industries – microelectronics, aerospace, robots, lasers, biotech, new energies – belong to the quaternary sector and cluster in places such as Silicon Valley in California, which attracts engineers and researchers from all over the world.',
              'صنایع شامل نساجی و چرم، غذایی، چوب و کاغذ، شیمیایی، فلزی، ماشین‌سازی و الکترونیک است. نواحی صنعتی سنتی نزدیک زغال‌سنگ، آهن و بندرها شکل گرفتند (اروپای غربی، شمال‌شرق امریکا). صنایع های‌تک – میکروالکترونیک، هوافضا، روبات، لیزر، زیست‌فناوری، انرژی‌های نو – جزء فعالیت‌های نوع چهارم‌اند و در مکان‌هایی مانند سیلیکون‌ولی کالیفرنیا متمرکزند که مهندسان و محققان سراسر جهان را جذب می‌کند.'] }
      ],
      tips: [
        ['Primary = extract; secondary = make; tertiary = serve; quaternary = knowledge.', 'نوع اول = استخراج؛ دوم = تولید؛ سوم = خدمات؛ چهارم = دانش.'],
        ['Subsistence feeds the family; commercial sells to the market.', 'معیشتی برای خانواده؛ تجاری برای بازار.'],
        ['Plantation = huge single-crop commercial farm, now mostly multinational-owned.', 'پلانتیشن = مزرعهٔ تجاری بزرگ تک‌محصولی، امروز بیشتر متعلق به شرکت‌های چندملیتی.'],
        ['China = top wheat producer; Iran 11th in 2015 (~14 Mt).', 'چین = بزرگ‌ترین تولیدکنندهٔ گندم؛ ایران یازدهم در ۲۰۱۵ (حدود ۱۴ میلیون تن).'],
        ['Silicon Valley = model high-tech region.', 'سیلیکون‌ولی = نمونهٔ ناحیهٔ صنایع پیشرفته.']
      ],
      activity: {
        type: 'dnd',
        title: ['Which type of economic activity?', 'کدام نوع فعالیت اقتصادی؟'],
        hint: ['Drag each job to the primary, secondary, tertiary or quaternary sector.', 'هر شغل را به فعالیت نوع اول، دوم، سوم یا چهارم بکش.'],
        buckets: [['Primary', 'نوع اول'], ['Secondary', 'نوع دوم'], ['Tertiary', 'نوع سوم'], ['Quaternary', 'نوع چهارم']],
        items: [
          { t: ['Fishing', 'صید ماهی'], b: 0 },
          { t: ['Coal mining', 'استخراج زغال‌سنگ'], b: 0 },
          { t: ['Car factory', 'کارخانهٔ خودروسازی'], b: 1 },
          { t: ['Textile mill', 'کارخانهٔ نساجی'], b: 1 },
          { t: ['Teacher', 'معلم'], b: 2 },
          { t: ['Truck transport', 'حمل‌ونقل با کامیون'], b: 2 },
          { t: ['Software research lab', 'آزمایشگاه پژوهش نرم‌افزار'], b: 3 },
          { t: ['Biotechnology start-up', 'شرکت زیست‌فناوری'], b: 3 }
        ]
      },
      quiz: [
        { q: ['Since the 1980s, economic activities are divided into how many groups?', 'از دههٔ ۱۹۸۰ فعالیت‌های اقتصادی به چند گروه تقسیم می‌شوند؟'],
          opts: [['Two', 'دو'], ['Three', 'سه'], ['Four', 'چهار'], ['Five', 'پنج']], a: 2,
          why: ['A fourth (knowledge-based) sector was added to the classic three.', 'بخش چهارم (دانش‌بنیان) به سه بخش قبلی افزوده شد.'] },
        { q: ['Mining and fishing are activities of the…', 'استخراج معدن و صید ماهی جزء کدام نوع فعالیت‌اند؟'],
          opts: [['Primary sector', 'نوع اول'], ['Secondary sector', 'نوع دوم'], ['Tertiary sector', 'نوع سوم'], ['Quaternary sector', 'نوع چهارم']], a: 0,
          why: ['They extract raw materials from land or sea.', 'مواد خام را از زمین یا دریا به دست می‌آورند.'] },
        { q: ['Farming that feeds only the farmer’s own family is…', 'کشاورزی‌ای که فقط غذای خانوادهٔ کشاورز را تأمین می‌کند چه نام دارد؟'],
          opts: [['Commercial farming', 'کشاورزی تجاری'], ['Subsistence farming', 'کشاورزی معیشتی'], ['Plantation', 'پلانتیشن'], ['Ranching', 'دامداری مزرعه‌ای']], a: 1,
          why: ['Subsistence farming is for self-consumption, not the market.', 'کشاورزی معیشتی برای مصرف خود است نه بازار.'] },
        { q: ['A vast single-crop commercial farm of coffee or sugar cane is a…', 'مزرعهٔ تجاری وسیع تک‌محصولی قهوه یا نیشکر چه نام دارد؟'],
          opts: [['Cooperative', 'تعاونی'], ['Plantation', 'پلانتیشن'], ['Kibbutz', 'کیبوتص'], ['Oasis', 'واحه']], a: 1,
          why: ['Plantations were built by Europeans in the Americas.', 'پلانتیشن‌ها را اروپاییان در قارهٔ امریکا احداث کردند.'] },
        { q: ['Which country is the world’s largest wheat producer?', 'بزرگ‌ترین تولیدکنندهٔ گندم جهان کدام کشور است؟'],
          opts: [['USA', 'امریکا'], ['China', 'چین'], ['Russia', 'روسیه'], ['Iran', 'ایران']], a: 1,
          why: ['China holds first place; Iran was 11th in 2015.', 'چین رتبهٔ نخست را دارد؛ ایران در ۲۰۱۵ یازدهم بود.'] },
        { q: ['High-tech industries such as microelectronics belong to the…', 'صنایع های‌تک مانند میکروالکترونیک جزء کدام بخش‌اند؟'],
          opts: [['Primary sector', 'نوع اول'], ['Secondary sector only', 'فقط نوع دوم'], ['Quaternary (knowledge-based) sector', 'نوع چهارم (دانش‌بنیان)'], ['Subsistence economy', 'اقتصاد معیشتی']], a: 2,
          why: ['They are knowledge-based, e.g. Silicon Valley.', 'دانش‌بنیان‌اند؛ مانند سیلیکون‌ولی.'] }
      ]
    },
    /* ---------------- درس ۸ ---------------- */
    {
      id: 'l8', minutes: 12,
      title: ['Economic regions: trade and the world economy', 'نواحی اقتصادی (تجارت و اقتصاد جهانی)'],
      desc: ['Chapter 3 · Trade, blocs, inequality, core–periphery, trade balance, free zones and the Islamic world.', 'فصل ۳ · تجارت، بلوک‌ها، نابرابری، مرکز–پیرامون، موازنهٔ تجاری، مناطق آزاد و جهان اسلام.'],
      learn: [
        { h: ['Trade and the two blocs', 'تجارت و دو بلوک'],
          p: ['Trade is buying and selling goods and services, inside a country or between countries; no country is self-sufficient today. After World War II the world split into the Western bloc (capitalist USA and western Europe) and the Eastern bloc (communist USSR, China, eastern Europe); the Cold War ended with the collapse of the Soviet Union in 1991.',
              'تجارت خرید و فروش کالا و خدمات است، در داخل مرزهای یک کشور یا بین کشورها؛ امروزه هیچ کشوری خودبسنده نیست. پس از جنگ جهانی دوم، جهان به بلوک غرب (کشورهای سرمایه‌داری امریکا و اروپای غربی) و بلوک شرق (کشورهای کمونیستی شوروی، چین و اروپای شرقی) تقسیم شد؛ جنگ سرد با فروپاشی شوروی در ۱۹۹۱ پایان یافت.'] },
        { h: ['Inequality and core–periphery', 'نابرابری و مرکز–پیرامون'],
          p: ['We live in a world of inequality: wealth is concentrated in a few countries (Oxfam’s wealth pyramid), and the Human Development Index (life expectancy, education, income) shows the gap. The core–periphery model: the core is the developed industrial countries that act like a magnet, drawing raw materials and profits from the periphery – poorer countries that export raw materials and import manufactured goods. This inequality shows in geographic landscapes.',
              'ما در جهانی آکنده از نابرابری زندگی می‌کنیم: ثروت در دست چند کشور متمرکز است (هرم ثروت آکسفام) و شاخص توسعهٔ انسانی (امید به زندگی، آموزش، درآمد) شکاف را نشان می‌دهد. مدل مرکز–پیرامون: مرکز، کشورهای توسعه‌یافتهٔ صنعتی‌اند که مانند آهن‌ربا مواد خام و سود را از پیرامون – کشورهای فقیرتری که مواد خام صادر و کالای ساخته‌شده وارد می‌کنند – جذب می‌کنند. این نابرابری در چشم‌اندازهای جغرافیایی نمایان می‌شود.'] },
        { h: ['Trade balance, free zones and shipping', 'موازنهٔ تجاری، مناطق آزاد و حمل دریایی'],
          p: ['If exports exceed imports the trade balance is positive, otherwise negative. Free trade zones are created to boost exports: goods enter and leave without customs duties or with tax exemptions, usually near ports and borders – Qeshm, Kish, Chabahar, Aras, Anzali and Arvand in Iran. Not all succeed; some become import bases. Most world trade moves by sea in container ships, bulk carriers and tankers, so ports are vital.',
              'اگر ارزش صادرات بیش از واردات باشد، موازنهٔ تجاری مثبت و در غیر این صورت منفی است. مناطق آزاد تجاری برای توسعهٔ صادرات ایجاد می‌شوند: کالا بدون پرداخت حقوق گمرکی یا با معافیت مالیاتی وارد و خارج می‌شود و معمولاً در مجاورت بنادر و مرزها قرار دارند – قشم، کیش، چابهار، ارس، انزلی و اروند در ایران. همهٔ آن‌ها موفق نیستند و برخی به پایگاه واردات تبدیل شده‌اند. بیشتر مبادلات جهان با کشتی‌های کانتینری، فله‌بر و نفت‌کش انجام می‌شود؛ بنابراین بنادر اهمیت حیاتی دارند.'] },
        { h: ['Case study: the Islamic world', 'مطالعهٔ موردی: جهان اسلام'],
          p: ['Muslims number over 1.5 billion, concentrated in Asia (the hearth of Islam) and North Africa. The Islamic world has great potential – energy, population, strategic straits – and shared institutions such as the OIC and ISESCO, but faces divisions fed by hostile powers. Hajj gathers Muslims of every nation and strengthens unity.',
              'مسلمانان بیش از یک‌ونیم میلیارد نفرند و بیشتر در آسیا (کانون اولیهٔ اسلام) و شمال افریقا متمرکزند. جهان اسلام قابلیت‌های زیادی دارد – انرژی، جمعیت، تنگه‌های راهبردی – و نهادهای مشترکی مانند سازمان همکاری اسلامی و آیسسکو، اما با تفرقه‌ای روبه‌روست که قدرت‌های سلطه‌گر به آن دامن می‌زنند. مراسم حج مسلمانان ملت‌های مختلف را گرد هم می‌آورد و اتحاد را تقویت می‌کند.'] }
      ],
      tips: [
        ['Western bloc vs. Eastern bloc after WWII; USSR collapsed in 1991.', 'بلوک غرب و شرق پس از جنگ جهانی دوم؛ فروپاشی شوروی ۱۹۹۱.'],
        ['HDI = life expectancy + education + income.', 'شاخص توسعهٔ انسانی = امید به زندگی + آموزش + درآمد.'],
        ['Core = rich industrial magnet; periphery = raw-material exporters.', 'مرکز = قطب صنعتی ثروتمند؛ پیرامون = صادرکنندهٔ مواد خام.'],
        ['Exports > imports → positive trade balance.', 'صادرات > واردات ← موازنهٔ تجاری مثبت.'],
        ['Iran’s free zones: Qeshm, Kish, Chabahar, Aras, Anzali, Arvand.', 'مناطق آزاد ایران: قشم، کیش، چابهار، ارس، انزلی، اروند.']
      ],
      activity: {
        type: 'dnd',
        title: ['Core or periphery?', 'مرکز یا پیرامون؟'],
        hint: ['Sort the features of the core–periphery model.', 'ویژگی‌های مدل مرکز–پیرامون را دسته‌بندی کن.'],
        buckets: [['Core', 'مرکز'], ['Periphery', 'پیرامون']],
        items: [
          { t: ['Developed industrial countries', 'کشورهای توسعه‌یافتهٔ صنعتی'], b: 0 },
          { t: ['Acts like a magnet for profit', 'مانند آهن‌ربا سود را جذب می‌کند'], b: 0 },
          { t: ['Exports manufactured goods and technology', 'صادرکنندهٔ کالای ساخته‌شده و فناوری'], b: 0 },
          { t: ['High HDI', 'شاخص توسعهٔ انسانی بالا'], b: 0 },
          { t: ['Exports raw materials', 'صادرکنندهٔ مواد خام'], b: 1 },
          { t: ['Imports manufactured goods', 'واردکنندهٔ کالای ساخته‌شده'], b: 1 },
          { t: ['Poverty and low income', 'فقر و درآمد پایین'], b: 1 },
          { t: ['Dependent on the core', 'وابسته به مرکز'], b: 1 }
        ]
      },
      quiz: [
        { q: ['After World War II the world divided into…', 'پس از جنگ جهانی دوم جهان به کدام دو بلوک تقسیم شد؟'],
          opts: [['North and South', 'شمال و جنوب'], ['Western (capitalist) and Eastern (communist) blocs', 'بلوک غرب (سرمایه‌داری) و بلوک شرق (کمونیستی)'], ['Islamic and Christian blocs', 'بلوک اسلامی و مسیحی'], ['Rich and poor blocs', 'بلوک ثروتمند و فقیر']], a: 1,
          why: ['Western = USA & western Europe; Eastern = USSR, China, eastern Europe.', 'غرب = امریکا و اروپای غربی؛ شرق = شوروی، چین و اروپای شرقی.'] },
        { q: ['Which is NOT a component of the Human Development Index?', 'کدام مورد جزء اجزای شاخص توسعهٔ انسانی نیست؟'],
          opts: [['Life expectancy', 'امید به زندگی'], ['Education', 'آموزش'], ['Income', 'درآمد'], ['Area of the country', 'مساحت کشور']], a: 3,
          why: ['HDI combines life expectancy, education and income.', 'شاخص توسعهٔ انسانی از امید به زندگی، آموزش و درآمد ساخته می‌شود.'] },
        { q: ['In the core–periphery model, the core…', 'در مدل مرکز–پیرامون، مرکز…'],
          opts: [['Exports raw materials', 'مواد خام صادر می‌کند'], ['Attracts most of the world’s wealth and profit like a magnet', 'مانند آهن‌ربا بخش عمدهٔ ثروت و سود جهان را جذب می‌کند'], ['Has the lowest HDI', 'کمترین شاخص توسعه را دارد'], ['Depends on the periphery for technology', 'برای فناوری به پیرامون وابسته است']], a: 1,
          why: ['The core is the rich industrial countries.', 'مرکز، کشورهای صنعتی ثروتمندند.'] },
        { q: ['If a country’s exports are worth more than its imports, its trade balance is…', 'اگر ارزش صادرات کشوری بیش از واردات آن باشد، موازنهٔ تجاری آن…'],
          opts: [['Negative', 'منفی'], ['Positive', 'مثبت'], ['Zero', 'صفر'], ['Undefined', 'نامشخص']], a: 1,
          why: ['Exports > imports = positive balance.', 'صادرات بیشتر از واردات = موازنهٔ مثبت.'] },
        { q: ['Free trade zones are created mainly to…', 'مناطق آزاد تجاری در اصل برای چه هدفی ایجاد می‌شوند؟'],
          opts: [['Collect more customs duties', 'دریافت عوارض گمرکی بیشتر'], ['Develop exports and boost the economy', 'توسعهٔ صادرات و رونق اقتصادی'], ['Stop imports', 'جلوگیری از واردات'], ['Protect forests', 'حفاظت از جنگل‌ها']], a: 1,
          why: ['Goods move without duties or with tax exemptions to promote exports.', 'کالا بدون حقوق گمرکی یا با معافیت مالیاتی جابه‌جا می‌شود تا صادرات رونق گیرد.'] },
        { q: ['Which of these is an Iranian free trade zone?', 'کدام مورد منطقهٔ آزاد تجاری ایران است؟'],
          opts: [['Qeshm', 'قشم'], ['Kashan', 'کاشان'], ['Hamedan', 'همدان'], ['Zanjan', 'زنجان']], a: 0,
          why: ['Qeshm, Kish, Chabahar, Aras, Anzali and Arvand are free zones.', 'قشم، کیش، چابهار، ارس، انزلی و اروند مناطق آزادند.'] },
        { q: ['Most of the world’s trade in goods is carried by…', 'بیشتر مبادلات کالای جهان با کدام وسیله انجام می‌شود؟'],
          opts: [['Aircraft', 'هواپیما'], ['Ships', 'کشتی'], ['Trains', 'قطار'], ['Trucks', 'کامیون']], a: 1,
          why: ['Container ships, bulk carriers and tankers dominate.', 'کشتی‌های کانتینری، فله‌بر و نفت‌کش سهم اصلی را دارند.'] }
      ]
    },
    /* ---------------- درس ۹ ---------------- */
    {
      id: 'l9', minutes: 10,
      title: ['Meaning and concept of political region', 'معنا و مفهوم ناحیهٔ سیاسی'],
      desc: ['Chapter 4 · What political geography studies and how politics and space shape each other.', 'فصل ۴ · موضوع جغرافیای سیاسی و تأثیر متقابل سیاست و فضای جغرافیایی.'],
      learn: [
        { h: ['Political region and its features', 'ناحیهٔ سیاسی و ویژگی‌های آن'],
          p: ['A political region is a space managed by a political unit: it has a defined territory and borders, a population, a governing authority and a centre. Managing it involves (a) organising space (like a school: walls, safe entrances, allocating rooms), (b) providing services and (c) keeping order and security. Cities, provinces, countries and even unions of countries are political regions.',
              'ناحیهٔ سیاسی فضایی است که یک واحد سیاسی آن را اداره می‌کند: قلمرو و مرز مشخص، جمعیت، مرجع اداره‌کننده و کانون دارد. ادارهٔ آن شامل الف) تنظیم امور فضا (مانند مدرسه: دیوارکشی، ورود و خروج ایمن، اختصاص فضاها)، ب) ارائهٔ خدمات و پ) حفظ نظم و امنیت است. شهرها، استان‌ها، کشورها و حتی اتحادیه‌های کشورها ناحیهٔ سیاسی‌اند.'] },
        { h: ['What is political geography?', 'جغرافیای سیاسی چیست؟'],
          p: ['Political geography studies the mutual effects of politics and geographic space. Its roots go back to Plato, Aristotle, Herodotus and Strabo, and to Muslim scholars such as Ibn Khaldun. Immanuel Kant taught geography for twenty years and used the term; Friedrich Ratzel, the German geographer, is a famous pioneer who wrote that states are always in conflict over control of geographic space.',
              'جغرافیای سیاسی به مطالعهٔ تأثیرات متقابل سیاست و فضای جغرافیایی می‌پردازد. پیشینهٔ آن به افلاطون، ارسطو، هرودت و استرابو و در دورهٔ تمدن اسلامی به اندیشمندانی چون ابن‌خلدون می‌رسد. ایمانوئل کانت بیست سال جغرافیا تدریس کرد و از عنوان جغرافیای سیاسی استفاده کرد؛ فردریش راتزل جغرافی‌دان آلمانی از مشهورترین پیش‌گامان است که نوشت کشورها همواره درگیر کشمکش بر سر تصاحب و کنترل فضای جغرافیایی‌اند.'] },
        { h: ['Politics shapes space', 'تأثیر سیاست بر فضای جغرافیایی'],
          p: ['Government decisions transform space: the Channel Tunnel (agreed by Britain and France) joined Britain to the continent; the Crimea referendum changed a region’s political status; ideology shows in landscapes – socialist architecture in the former USSR, or mosques and Islamic architecture in Muslim lands. In turn, geography (resources, location, relief) influences political decisions.',
              'تصمیمات حکومت‌ها فضا را دگرگون می‌کند: تونل مانش (با توافق انگلستان و فرانسه) بریتانیا را به قاره متصل کرد؛ همه‌پرسی کریمه وضعیت سیاسی یک ناحیه را تغییر داد؛ ایدئولوژی در چشم‌اندازها نمایان است – معماری سوسیالیستی در شوروی سابق، یا مساجد و معماری اسلامی در سرزمین‌های مسلمان. متقابلاً جغرافیا (منابع، موقعیت، ناهمواری) بر تصمیمات سیاسی اثر می‌گذارد.'] }
      ],
      tips: [
        ['Political region: territory + borders + population + governing authority + centre.', 'ناحیهٔ سیاسی: قلمرو + مرز + جمعیت + مرجع اداره‌کننده + کانون.'],
        ['Management = organising space, services, order & security.', 'مدیریت = تنظیم فضا، خدمات، نظم و امنیت.'],
        ['Kant used the term; Ratzel is the famous pioneer of political geography.', 'کانت اصطلاح را به کار برد؛ راتزل پیش‌گام مشهور جغرافیای سیاسی است.'],
        ['Channel Tunnel & Crimea: politics changing space.', 'تونل مانش و کریمه: تغییر فضا با تصمیم سیاسی.']
      ],
      activity: {
        type: 'mapfind',
        title: ['Places in the lesson', 'مکان‌های درس'],
        hint: ['Find the United Kingdom and France (Channel Tunnel), Ukraine (Crimea), Germany (Ratzel, Kant) and Tunisia (Ibn Khaldun’s statue).', 'بریتانیا و فرانسه (تونل مانش)، اوکراین (کریمه)، آلمان (راتزل و کانت) و تونس (تندیس ابن‌خلدون) را پیدا کن.'],
        targets: ['GB', 'FR', 'UA', 'DE', 'TN'],
        bounds: [[28, -15], [62, 45]]
      },
      quiz: [
        { q: ['Political geography studies…', 'جغرافیای سیاسی چه چیزی را مطالعه می‌کند؟'],
          opts: [['Only elections', 'فقط انتخابات'], ['The mutual effects of politics and geographic space', 'تأثیرات متقابل سیاست و فضای جغرافیایی'], ['Climate change', 'تغییر اقلیم'], ['Trade routes only', 'فقط مسیرهای تجاری']], a: 1,
          why: ['Politics shapes space and space shapes politics.', 'سیاست بر فضا و فضا بر سیاست اثر می‌گذارد.'] },
        { q: ['Who is named as one of the most famous pioneers of political geography?', 'کدام‌یک از مشهورترین پیش‌گامان جغرافیای سیاسی است؟'],
          opts: [['Köppen', 'کوپن'], ['Friedrich Ratzel', 'فردریش راتزل'], ['Eratosthenes', 'اراتوستن'], ['Carl Sauer', 'کارل ساوئر']], a: 1,
          why: ['Ratzel, the German geographer, wrote about states competing for space.', 'راتزل جغرافی‌دان آلمانی دربارهٔ رقابت کشورها بر سر فضا نوشت.'] },
        { q: ['Which philosopher taught geography for over twenty years and used the term political geography?', 'کدام فیلسوف بیش از بیست سال جغرافیا تدریس کرد و عنوان جغرافیای سیاسی را به کار برد؟'],
          opts: [['Plato', 'افلاطون'], ['Immanuel Kant', 'ایمانوئل کانت'], ['Aristotle', 'ارسطو'], ['Herodotus', 'هرودت']], a: 1,
          why: ['Kant taught geography at university for more than 20 years.', 'کانت بیش از بیست سال در دانشگاه جغرافیا تدریس کرد.'] },
        { q: ['The Channel Tunnel is an example of…', 'تونل مانش نمونهٔ چیست؟'],
          opts: [['A natural region', 'ناحیهٔ طبیعی'], ['Political decisions changing geographic space', 'تأثیر تصمیم سیاسی بر فضای جغرافیایی'], ['Cultural diffusion', 'پخش فرهنگی'], ['Desertification', 'بیابان‌زایی']], a: 1,
          why: ['An agreement between Britain and France linked the island to Europe.', 'توافق انگلستان و فرانسه جزیره را به اروپا متصل کرد.'] },
        { q: ['Which is NOT part of managing a political region?', 'کدام مورد جزء ادارهٔ ناحیهٔ سیاسی نیست؟'],
          opts: [['Organising space', 'تنظیم امور فضا'], ['Providing services', 'ارائهٔ خدمات'], ['Keeping order and security', 'حفظ نظم و امنیت'], ['Changing the climate', 'تغییر آب‌وهوا']], a: 3,
          why: ['The three tasks are organising space, services and security.', 'سه وظیفه: تنظیم فضا، خدمات و امنیت.'] }
      ]
    },
    /* ---------------- درس ۱۰ ---------------- */
    {
      id: 'l10', minutes: 12,
      title: ['The country, a political region', 'کشور، یک ناحیهٔ سیاسی'],
      desc: ['Chapter 4 · Pillars of a state, types of borders, sea limits, capitals, nation and forms of government.', 'فصل ۴ · ارکان کشور، انواع مرز، مرزهای دریایی، پایتخت، ملت و انواع حکومت.'],
      learn: [
        { h: ['Three pillars of a country', 'سه رکن بنیادی کشور'],
          p: ['A country has at least three pillars: (1) territory – a part of the Earth’s surface with land, water and air space; no country exists without it; (2) population/nation – people settled in that territory; (3) government – the political system that runs affairs and holds sovereignty. A nation is a people sharing history, language, religion, economy and ideals; its identity forms over generations.',
              'کشور دست‌کم سه رکن بنیادی دارد: ۱) سرزمین – بخشی از سطح زمین شامل خشکی، آب و فضای هوایی؛ هیچ کشوری بدون سرزمین قابل تصور نیست؛ ۲) جمعیت/ملت – مردمی که در آن سرزمین مستقرند؛ ۳) حکومت – نظام سیاسی که امور را اداره می‌کند و حاکمیت دارد. ملت جمعیتی است با اشتراکات تاریخی، زبانی، مذهبی، اقتصادی و آرمانی که هویت آن طی نسل‌های متوالی شکل گرفته است.'] },
        { h: ['Borders and their types', 'مرز و انواع آن'],
          p: ['A border is a conventional line marking the limits of a political region and the extent of sovereignty. By appearance: natural borders follow rivers, mountains, lakes; geometric borders follow straight lines or meridians and parallels (much of Africa, USA–Canada). By origin: antecedent borders were drawn before settlement; subsequent borders were drawn after people settled, based on cultural patterns (India–Pakistan, ethnic/religious lines); superimposed (imposed) borders ignore culture and split peoples – colonial borders in Africa. Iran’s borders total about 8,755 km: 5,191 km land, 1,918 km river, 2,700 km sea (source: Border Guard Command). Borders can bring stability or conflict (Arvand Rud dispute used as a pretext for the imposed war).',
              'مرز خطی اعتباری و قراردادی است که حدود یک ناحیهٔ سیاسی و قلمرو حاکمیت را مشخص می‌کند. از نظر شکل: مرزهای طبیعی بر پدیده‌هایی مانند رود، کوه و دریاچه منطبق‌اند؛ مرزهای هندسی در امتداد خطوط مستقیم یا مدارها و نصف‌النهارها هستند (بخش بزرگی از افریقا، امریکا–کانادا). از نظر پیدایش: مرزهای پیشین قبل از سکونت مردم ترسیم شده‌اند؛ مرزهای تطبیقی پس از سکونت و با توجه به شرایط فرهنگی، قومی و دینی (مرز هند و پاکستان)؛ مرزهای تحمیلی بدون توجه به فرهنگ، اقوام هم‌زبان و هم‌دین را جدا می‌کنند (مرزهای استعماری افریقا). طول مرزهای ایران حدود ۸۷۵۵ کیلومتر است: ۵۱۹۱ کیلومتر خشکی، ۱۹۱۸ کیلومتر رودخانه‌ای و ۲۷۰۰ کیلومتر دریایی (مأخذ: فرماندهی مرزبانی). مرزها می‌توانند عامل ثبات یا منازعه باشند (اختلاف اروندرود بهانهٔ جنگ تحمیلی).'] },
        { h: ['Sea limits', 'مرزهای دریایی'],
          p: ['Sea borders start from the baseline – the lowest low-tide line. Waters behind it (towards the shore) are internal waters. From the baseline out to 12 nautical miles is the territorial sea, owned by the coastal state, though foreign ships have innocent passage. Beyond lie the contiguous zone and the exclusive economic zone (up to 200 nautical miles) where the coastal state controls resources. The high seas belong to no one; navigation, fishing and research are free for all.',
              'مرز دریایی از خط مبنا – پایین‌ترین حد جزر – آغاز می‌شود. آب‌های پشت خط مبنا (به‌طرف ساحل) آب‌های داخلی‌اند. از خط مبنا تا ۱۲ مایل دریایی، دریای سرزمینی است که به کشور ساحلی تعلق دارد اما کشتی‌های دیگر حق عبور بی‌ضرر دارند. پس از آن منطقهٔ نظارت و منطقهٔ انحصاری اقتصادی (تا ۲۰۰ مایل دریایی) قرار دارد که کشور ساحلی بر منابع آن حاکم است. آب‌های آزاد در مالکیت هیچ کشوری نیستند و کشتیرانی، ماهیگیری و تحقیقات در آن‌ها برای همه آزاد است.'] },
        { h: ['Capitals and forms of government', 'پایتخت و انواع حکومت'],
          p: ['The capital usually becomes the largest and most important city; sites are chosen for suitable environment (water, fertile land), central position, access to transport networks, security and history – some capitals like Paris, Tokyo and Tehran have kept their role for centuries. By distribution of power, governments are: unitary (centralised – power flows from one centre, local units only execute; e.g. France, Iran), federal (states share power with the central government, which handles defence and foreign policy; e.g. USA, Australia, Germany), and confederal (a loose union of independent states).',
              'پایتخت معمولاً به بزرگ‌ترین و مهم‌ترین شهر کشور تبدیل می‌شود؛ در انتخاب مکان آن شرایط محیطی مناسب (آب، زمین حاصلخیز)، موقعیت مرکزی، دسترسی به شبکهٔ راه‌ها، امنیت و پیشینهٔ تاریخی مؤثرند – برخی پایتخت‌ها مانند پاریس، توکیو و تهران قرن‌ها این نقش را حفظ کرده‌اند. حکومت‌ها از نظر توزیع قدرت سه گونه‌اند: بسیط یا متمرکز (قدرت از یک کانون؛ واحدهای محلی فقط مجری‌اند؛ مانند فرانسه و ایران)، فدرال (ایالت‌ها قدرت را با حکومت مرکزی تقسیم می‌کنند و مرکز، دفاع و سیاست خارجی را بر عهده دارد؛ مانند امریکا، استرالیا و آلمان) و کنفدرال (اتحاد سست کشورهای مستقل).'] }
      ],
      tips: [
        ['Three pillars: territory, nation/population, government.', 'سه رکن: سرزمین، ملت/جمعیت، حکومت.'],
        ['Natural vs. geometric borders; antecedent / subsequent / superimposed.', 'مرز طبیعی و هندسی؛ پیشین / تطبیقی / تحمیلی.'],
        ['Iran borders ≈ 8,755 km: 5,191 land, 1,918 river, 2,700 sea.', 'مرز ایران ≈ ۸۷۵۵ کیلومتر: ۵۱۹۱ خشکی، ۱۹۱۸ رودخانه‌ای، ۲۷۰۰ دریایی.'],
        ['Baseline → 12 nm territorial sea → EEZ 200 nm → high seas.', 'خط مبنا ← دریای سرزمینی ۱۲ مایل ← منطقهٔ انحصاری اقتصادی ۲۰۰ مایل ← آب‌های آزاد.'],
        ['Unitary (Iran, France), federal (USA, Australia), confederal.', 'بسیط (ایران، فرانسه)، فدرال (امریکا، استرالیا)، کنفدرال.']
      ],
      activity: {
        type: 'mapfind',
        title: ['Unitary or federal?', 'بسیط یا فدرال؟'],
        hint: ['Find the federal states named in the lesson – USA, Australia, Germany, Nepal – and the unitary states France and Iran.', 'کشورهای فدرال درس – امریکا، استرالیا، آلمان، نپال – و کشورهای بسیط فرانسه و ایران را پیدا کن.'],
        targets: ['US', 'AU', 'DE', 'NP', 'FR', 'IR'],
        bounds: [[-45, -140], [75, 170]]
      },
      quiz: [
        { q: ['Which is NOT one of the three basic pillars of a country?', 'کدام مورد جزء سه رکن بنیادی کشور نیست؟'],
          opts: [['Territory', 'سرزمین'], ['Population (nation)', 'جمعیت (ملت)'], ['Government', 'حکومت'], ['A coastline', 'خط ساحلی']], a: 3,
          why: ['Many countries are land-locked; a coast is not a pillar.', 'بسیاری از کشورها محصور در خشکی‌اند؛ ساحل رکن نیست.'] },
        { q: ['Borders drawn by colonial powers in Africa without regard to peoples and cultures are…', 'مرزهایی که استعمارگران در افریقا بدون توجه به اقوام و فرهنگ‌ها کشیدند چه نوع مرزی‌اند؟'],
          opts: [['Natural borders', 'مرزهای طبیعی'], ['Subsequent borders', 'مرزهای تطبیقی'], ['Superimposed (imposed) borders', 'مرزهای تحمیلی'], ['Antecedent borders', 'مرزهای پیشین']], a: 2,
          why: ['Imposed borders split peoples sharing language and religion.', 'مرزهای تحمیلی اقوام هم‌زبان و هم‌دین را از هم جدا می‌کنند.'] },
        { q: ['The India–Pakistan border, drawn to separate Muslim and Hindu areas, is a…', 'مرز هند و پاکستان که برای جداکردن مناطق مسلمان‌نشین و هندونشین کشیده شد چه نوع مرزی است؟'],
          opts: [['Subsequent border', 'مرز تطبیقی'], ['Geometric border', 'مرز هندسی'], ['Imposed border', 'مرز تحمیلی'], ['Sea border', 'مرز دریایی']], a: 0,
          why: ['Subsequent borders respect cultural conditions.', 'مرز تطبیقی با توجه به شرایط فرهنگی تعیین می‌شود.'] },
        { q: ['The territorial sea extends from the baseline to…', 'دریای سرزمینی از خط مبنا تا چند مایل دریایی امتداد دارد؟'],
          opts: [['3 nautical miles', '۳ مایل دریایی'], ['12 nautical miles', '۱۲ مایل دریایی'], ['24 nautical miles', '۲۴ مایل دریایی'], ['200 nautical miles', '۲۰۰ مایل دریایی']], a: 1,
          why: ['12 nm territorial sea; the EEZ reaches 200 nm.', '۱۲ مایل دریای سرزمینی؛ منطقهٔ انحصاری اقتصادی تا ۲۰۰ مایل.'] },
        { q: ['The baseline for sea borders is…', 'خط مبنا در تعیین مرز دریایی چیست؟'],
          opts: [['The highest tide line', 'بالاترین حد مد'], ['The lowest low-tide line', 'پایین‌ترین حد جزر'], ['The edge of the continental shelf', 'لبهٔ فلات قاره'], ['The middle of the sea', 'وسط دریا']], a: 1,
          why: ['The lowest limit of low tide is the baseline.', 'پایین‌ترین حد جزر، خط مبناست.'] },
        { q: ['In a federal system…', 'در نظام فدرال…'],
          opts: [['All power is in one centre', 'همهٔ قدرت در یک کانون است'], ['States share power; the centre handles defence and foreign policy', 'ایالت‌ها در قدرت شریک‌اند و مرکز، دفاع و سیاست خارجی را بر عهده دارد'], ['There is no central government', 'حکومت مرکزی وجود ندارد'], ['Provinces cannot make any law', 'استان‌ها هیچ قانونی وضع نمی‌کنند']], a: 1,
          why: ['Examples: USA, Australia, Germany.', 'نمونه: امریکا، استرالیا، آلمان.'] },
        { q: ['About how long are Iran’s borders in total?', 'طول کل مرزهای ایران تقریباً چقدر است؟'],
          opts: [['About 5,000 km', 'حدود ۵۰۰۰ کیلومتر'], ['About 8,755 km', 'حدود ۸۷۵۵ کیلومتر'], ['About 12,000 km', 'حدود ۱۲۰۰۰ کیلومتر'], ['About 20,000 km', 'حدود ۲۰۰۰۰ کیلومتر']], a: 1,
          why: ['5,191 land + 1,918 river + 2,700 sea ≈ 8,755 km.', '۵۱۹۱ خشکی + ۱۹۱۸ رودخانه‌ای + ۲۷۰۰ دریایی ≈ ۸۷۵۵ کیلومتر.'] }
      ]
    },
    /* ---------------- درس ۱۱ ---------------- */
    {
      id: 'l11', minutes: 13,
      title: ['Geopolitics', 'ژئوپلیتیک'],
      desc: ['Chapter 4 · Power, geopolitical theories, national power and case studies: Persian Gulf and the EU.', 'فصل ۴ · قدرت، نظریه‌های ژئوپلیتیک، قدرت ملی و مطالعات موردی خلیج فارس و اتحادیهٔ اروپا.'],
      learn: [
        { h: ['Power and the geopolitics model', 'قدرت و مدل ژئوپلیتیک'],
          p: ['Power is the ability to do what one wants; in the Qur’an the source of all power is God, entrusted to humans. Geopolitics is a branch of political geography that studies the relations of three elements – geography, politics and power. Political actors (politicians, governments, institutions, international organisations) seek power to reach their goals; geographic factors give or limit that power.',
              'قدرت به معنای توانایی انجام کاری است که مطلوب انسان است؛ از نظر قرآن منبع اصلی قدرت خداوند است که به‌صورت امانت به انسان داده شده. ژئوپلیتیک شاخه‌ای از دانش جغرافیای سیاسی است که روابط متقابل سه عنصر جغرافیا، سیاست و قدرت را مطالعه می‌کند. بازیگران سیاسی (سیاستمداران، حکومت‌ها، نهادها و سازمان‌های بین‌المللی) برای رسیدن به اهداف خود در پی قدرت‌اند و عوامل جغرافیایی این قدرت را می‌سازند یا محدود می‌کنند.'] },
        { h: ['Classic theories', 'نظریه‌های کلاسیک'],
          p: ['Ratzel (late 19th c.): states compete for space; big powers absorb small ones. Sir Halford Mackinder, the English geographer: Asia, Europe and Africa form the “World Island”; its inaccessible core – Eurasia from the Volga to Siberia – is the Heartland or pivot; whoever controls East Europe commands the Heartland, the World Island and the world. Alfred Mahan: sea power – a nation with seafaring culture, good coasts, ports and a merchant and naval fleet dominates trade and the world. Later thinkers added air power.',
              'راتزل (اواخر قرن نوزدهم): کشورها بر سر فضا رقابت می‌کنند و قدرت‌های بزرگ کشورهای کوچک را ضمیمهٔ خود می‌سازند. سر هلفورد مکیندر جغرافی‌دان انگلیسی: سه قارهٔ به‌هم‌چسبیدهٔ آسیا، اروپا و افریقا «جزیرهٔ جهانی» است؛ بخش مرکزی و دور از دسترس آن – اوراسیا از رود ولگا تا سیبری – «هارتلند» یا قلب زمین است؛ هر کس بر شرق اروپا مسلط شود بر هارتلند، جزیرهٔ جهانی و جهان فرمان می‌راند. آلفرد ماهان: قدرت دریایی – ملتی با فرهنگ دریانوردی، سواحل مناسب، بندرها و ناوگان تجاری و نظامی، بر تجارت و جهان مسلط می‌شود. بعدها قدرت هوایی نیز مطرح شد.'] },
        { h: ['National power', 'قدرت ملی'],
          p: ['National power is built from geographic factors (location, climate, size and shape, relief, biological and mineral resources, population), economic, political, military, cultural and scientific factors. Geographic factors fall into five groups: location (absolute & relative), size and shape, topography, biological foundations (water, soil, climate, vegetation – water will be a source of future conflict) and energy/mineral resources (which count only when used for industry, as in China and Brazil). Iran’s access to two seas, Hormuz, Jask and the oceanic port of Chabahar are strong geopolitical assets.',
              'قدرت ملی از عوامل جغرافیایی (موقعیت، آب‌وهوا، وسعت و شکل، ناهمواری، منابع زیستی و معدنی، جمعیت)، اقتصادی، سیاسی، نظامی، فرهنگی و علمی ساخته می‌شود. عوامل جغرافیایی پنج گروه‌اند: موقعیت (ریاضی و نسبی)، وسعت و شکل، توپوگرافی، بنیادهای زیستی (آب، خاک، آب‌وهوا، پوشش گیاهی – آب از عوامل کشمکش آیندهٔ جهان است) و منابع انرژی و معدنی (که فقط با به‌کارگیری در صنعت منشأ قدرت‌اند؛ مانند چین و برزیل). دسترسی ایران به دو دریا، تنگهٔ هرمز، بندر جاسک و بندر اقیانوسی چابهار از سرمایه‌های ژئوپلیتیکی مهم کشور است.'] },
        { h: ['Case studies: Persian Gulf and the European Union', 'مطالعات موردی: خلیج فارس و اتحادیهٔ اروپا'],
          p: ['A geopolitical region is an area whose location and resources make it a focus of power rivalry. The Persian Gulf, with the curved Strait of Hormuz between Iran and Oman, holds the world’s biggest oil and gas reserves; shared issues are tanker pollution, fresh-water shortage, arms sales and foreign military presence – convergence (cooperation) versus divergence. Europe: over 10 million km², mostly lowland with the young Alps, Pyrenees and Carpathians, temperate climate, dense population, Indo-European languages, Christianity, advanced industry. The European Union is a model of convergence – common market, euro currency, free movement – though Switzerland, Norway and Iceland stayed out and Britain left (Brexit).',
              'ناحیهٔ ژئوپلیتیکی منطقه‌ای است که موقعیت و منابع آن، آن را کانون رقابت قدرت‌ها کرده است. خلیج فارس با تنگهٔ خمیدهٔ هرمز میان ایران و عمان، بزرگ‌ترین ذخایر نفت و گاز جهان را دارد؛ مسائل مشترک آن آلودگی ناشی از نفت‌کش‌ها، کمبود آب شیرین، فروش اسلحه و حضور نظامی بیگانگان است – همگرایی (نزدیک‌شدن کشورها تا تشکیل سازمان منطقه‌ای) در برابر واگرایی. اروپا: بیش از ده میلیون کیلومتر مربع، بیشتر پست و کم‌ارتفاع با کوه‌های جوان آلپ، پیرنه و کارپات، اقلیم معتدل، تراکم جمعیت زیاد، زبان‌های هندواروپایی، دین مسیحیت و صنعت پیشرفته. اتحادیهٔ اروپا نمونهٔ همگرایی است – بازار مشترک، پول واحد یورو، رفت‌وآمد آزاد – هرچند سوئیس، نروژ و ایسلند عضو نیستند و بریتانیا خارج شد (برگزیت).'] }
      ],
      tips: [
        ['Geopolitics = geography × politics × power.', 'ژئوپلیتیک = جغرافیا × سیاست × قدرت.'],
        ['Mackinder: World Island & Heartland (Eurasia, Volga→Siberia).', 'مکیندر: جزیرهٔ جهانی و هارتلند (اوراسیا از ولگا تا سیبری).'],
        ['Mahan: sea power; Ratzel: competition for space.', 'ماهان: قدرت دریایی؛ راتزل: رقابت بر سر فضا.'],
        ['Five geographic factors of national power: location, size/shape, topography, biological foundations, energy/minerals.', 'پنج عامل جغرافیایی قدرت ملی: موقعیت، وسعت و شکل، توپوگرافی، بنیادهای زیستی، انرژی و معادن.'],
        ['Convergence (EU) vs. divergence; Switzerland, Norway, Iceland are not EU members.', 'همگرایی (اتحادیهٔ اروپا) در برابر واگرایی؛ سوئیس، نروژ و ایسلند عضو نیستند.']
      ],
      activity: {
        type: 'mapfind',
        title: ['Heartland and non-EU Europe', 'هارتلند و اروپای غیرعضو'],
        hint: ['Find Russia and Kazakhstan (Mackinder’s Heartland), Switzerland, Norway and Iceland (European non-members of the EU) and Oman (the other shore of Hormuz).', 'روسیه و قزاقستان (هارتلند مکیندر)، سوئیس، نروژ و ایسلند (کشورهای اروپایی غیرعضو اتحادیه) و عمان (سوی دیگر تنگهٔ هرمز) را پیدا کن.'],
        targets: ['RU', 'KZ', 'CH', 'NO', 'IS', 'OM'],
        bounds: [[15, -30], [78, 100]]
      },
      quiz: [
        { q: ['Geopolitics studies the mutual relations of which three elements?', 'ژئوپلیتیک روابط متقابل کدام سه عنصر را مطالعه می‌کند؟'],
          opts: [['Land, sea, air', 'خشکی، دریا، هوا'], ['Geography, politics, power', 'جغرافیا، سیاست، قدرت'], ['Trade, culture, religion', 'تجارت، فرهنگ، دین'], ['Climate, soil, water', 'اقلیم، خاک، آب']], a: 1,
          why: ['The model connects geography, politics and power.', 'مدل، جغرافیا، سیاست و قدرت را به هم پیوند می‌دهد.'] },
        { q: ['Who called Eurasia’s inaccessible core the “Heartland”?', 'چه کسی بخش مرکزی اوراسیا را «هارتلند» نامید؟'],
          opts: [['Alfred Mahan', 'آلفرد ماهان'], ['Halford Mackinder', 'هلفورد مکیندر'], ['Friedrich Ratzel', 'فردریش راتزل'], ['Immanuel Kant', 'ایمانوئل کانت']], a: 1,
          why: ['Mackinder: who rules East Europe commands the Heartland.', 'مکیندر: هر کس بر شرق اروپا مسلط شود بر هارتلند فرمان می‌راند.'] },
        { q: ['Mackinder’s “World Island” consists of…', '«جزیرهٔ جهانی» مکیندر شامل کدام قاره‌هاست؟'],
          opts: [['The Americas', 'قارهٔ امریکا'], ['Asia, Europe and Africa', 'آسیا، اروپا و افریقا'], ['Australia and Antarctica', 'استرالیا و جنوبگان'], ['Europe only', 'فقط اروپا']], a: 1,
          why: ['The three joined continents form the World Island.', 'سه قارهٔ به‌هم‌چسبیده جزیرهٔ جهانی را می‌سازند.'] },
        { q: ['Alfred Mahan emphasised…', 'آلفرد ماهان بر کدام قدرت تأکید داشت؟'],
          opts: [['Land power', 'قدرت خشکی'], ['Sea power', 'قدرت دریایی'], ['Air power', 'قدرت هوایی'], ['Space power', 'قدرت فضایی']], a: 1,
          why: ['Seafaring culture, coasts, ports and fleets bring dominance.', 'فرهنگ دریانوردی، سواحل، بندرها و ناوگان، برتری می‌آورد.'] },
        { q: ['According to the book, which resource will be a major cause of future conflict between countries?', 'به گفتهٔ کتاب، کدام منبع از عوامل کشمکش کشورها در آیندهٔ جهان است؟'],
          opts: [['Gold', 'طلا'], ['Water', 'آب'], ['Timber', 'چوب'], ['Salt', 'نمک']], a: 1,
          why: ['Rising population and consumption make water scarce.', 'افزایش جمعیت و مصرف، آب را کمیاب می‌کند.'] },
        { q: ['Countries drawing closer to form a regional organisation for shared goals is called…', 'نزدیک‌شدن کشورها تا سرحد تشکیل سازمانی منطقه‌ای برای اهداف مشترک چه نام دارد؟'],
          opts: [['Divergence', 'واگرایی'], ['Convergence', 'همگرایی'], ['Colonisation', 'استعمار'], ['Diffusion', 'پخش']], a: 1,
          why: ['The EU is the classic example of convergence.', 'اتحادیهٔ اروپا نمونهٔ کلاسیک همگرایی است.'] },
        { q: ['Which European countries are named as NOT members of the European Union?', 'کدام کشورهای اروپایی عضو اتحادیهٔ اروپا نیستند؟'],
          opts: [['France, Germany, Italy', 'فرانسه، آلمان، ایتالیا'], ['Switzerland, Norway, Iceland', 'سوئیس، نروژ، ایسلند'], ['Spain, Portugal, Greece', 'اسپانیا، پرتغال، یونان'], ['Poland, Hungary, Austria', 'لهستان، مجارستان، اتریش']], a: 1,
          why: ['Switzerland, Norway and Iceland stayed outside the EU.', 'سوئیس، نروژ و ایسلند عضو اتحادیه نیستند.'] },
        { q: ['The Strait of Hormuz lies between Iran and…', 'تنگهٔ هرمز بین ایران و کدام کشور قرار دارد؟'],
          opts: [['Iraq', 'عراق'], ['Oman', 'عمان'], ['Qatar', 'قطر'], ['Pakistan', 'پاکستان']], a: 1,
          why: ['The curved strait separates Iran from Oman’s Musandam.', 'این تنگهٔ خمیده، ایران را از عمان جدا می‌کند.'] }
      ]
    }
  ]
});
