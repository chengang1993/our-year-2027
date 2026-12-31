/*
 * 一页 · 一年 — 故事数据（致宝的 2026，署名小刚）
 * ------------------------------------------------------------
 * 照片：用户提供的 D:\iPhone照片\2026年 内文件与本次会话上传的五月合照；
 *       网页使用 assets/photos/*.webp（已剥离 EXIF/位置等元数据），原件不动。
 * 真实记录（来源：用户授权读取的 GitHub 私有档案 chengang1993/chengang1993 @ d937f62）：
 *  - docs/10-life.md「情感 › 现任 / 目前的相处方式」与 data/profile.json 的 life.partner：
 *    起始 2022-12-30；截至 2026 年底一起走过四年；分开居住；
 *    她养了一只萨摩耶、两只猫；周末去她那里住一天。
 *  - 称呼与署名（用户本轮明确）：小圆；日常称呼「宝 / 宝贝」；署名「小刚」。
 * 书写约定：{name}→小圆，{pet}→宝贝，{from}→小刚（在 app.js 的 personalize 内渲染）。
 * 事实边界：
 *  - 序章纪念卡、信中的关系概况与末尾称谓是已核实信息；每月配文是依据照片画面的抒情写作；
 *    没有把任何想象写成已核实的她的原话或共同事件。允许用户后续继续校正。
 *  - 五月合照来自本次上传附件；无原始拍摄时间，只按五月归档，不伪造日期。
 *  - 10 月含一张带「AI生成」水印的红色祝福卡片；IMG_1641 为私密健康截图，未纳入。
 *  - 有原生日期的三张相机照片：2026-07-04 22:06:18、2026-11-15 21:22:31、2026-11-21 18:01:20。
 *  - 有一月、三月、九月、十月四个时间点的通话或生活记录；其余只按月份收入相册。
 *  - 页面上不显示未经证实的日期，也不保留临时校验文字；只有月份与真实时间点。
 *  - 入场暗号“池故”仅在 gate.js；页面内署名与日常称呼用小刚，二者用途不同。
 */
window.OUR_YEAR = {
  demo: false,
  demoEdition: 'personal',
  demoTag: '给小圆 · 2026',
  year: 2026,
  nextYear: 2027,
  targetIso: '2027-01-01T00:00:00+08:00',
  timezoneLabel: '北京时间',
  couple: { to: '宝贝', pet: '宝贝', name: '小圆', from: '小刚' },
  togetherSince: '2022-12-30',

  cover: {
    edition: 'VOL. 01 · 2026 — 2027',
    titleLines: [{ text: '这一年，' }, { text: '镜头里都是你。', highlight: '都是你' }],
    subtitle: '2026 · 小刚写给宝贝的年度相册',
    musicNote: '《一格格》为你播放',
    cta: '翻开我们的 2026',
    scrollHint: 'SCROLL TO REMEMBER',
    sticker: '写给宝的 · 年度存档',
    photos: [
      { src: 'assets/photos/nov_us.webp', ratio: 1.3333, alt: '我们戴眼镜的贴脸合照', caption: '这一张，是我们。' },
      { src: 'assets/photos/jan_plush.webp', ratio: .75, alt: '小圆抱着毛绒玩偶的近景', caption: '可爱的宝' },
      { src: 'assets/photos/dec_hat.webp', ratio: .75, alt: '你戴红白圣诞帽、双手托脸的照片', caption: '十二月，圣诞帽。' }
    ]
  },

  overture: {
    chapterNo: '序',
    overline: 'PROLOGUE · OUR 2026 IN FRAMES',
    lines: ['时间往前走，', '小刚偷偷按下了保存。', '小圆的每个瞬间，', '都被好好装订成这一年。'],
    highlight: '关于小圆',
    foot: '—— 给 2026 的宝贝，也给 2027 年的小圆',
    keepsake: {
      since: '2022.12.30', days: '1463', label: '不知不觉，已经一起走过',
      title: '第四年，原来已经这么久了。',
      line: '从相遇到现在，最想留住的，还是每一个有宝的今天。'
    }
  },

  littleThings: {
    afterChapter: 6,
    overline: 'LOVE LOG · POOL GU & XIAOYUAN',
    title: ['这一年，小刚存了', '好多好多小圆。'],
    note: '从年初到年尾，把闪光的瞬间攒成一册。想看见宝的时候，就把这些画面翻出来。',
    words: ['小圆', '宝贝', '小刚', '宝的笑', '四年', '从2022.12.30', '周末住一天', '萨摩耶', '两只猫', '抱玩偶', '零点视频', '猫耳', '蝴蝶结', '小胡须', '花束', '游戏', '粉色', '托脸', '六月', '夜宵', '比耶', '鬼脸', '甜品', '圣诞帽', '我们', '同框', '这一年', '好多好多小圆', '可爱', '存档', '2026', '2027']
  },

  chapters: [
    {
      id: 'january', month: 1, monthEn: 'JANUARY', tone: 'frost', layout: 'editorial',
      dateLabel: '一月 · 2026', dateNote: '',
      kicker: '一月的镜头里，是刚开始的一年',
      titleLines: [{ text: '一月的宝，' }, { text: '可爱藏不住。', accent: true }],
      body: [
        '第一张，宝抱着蓝灰色的毛绒玩偶，眼睛亮亮地凑近镜头。玩偶很可爱，可凑近镜头的宝贝更抢镜。',
        '再往下翻，是小圆穿白衬衫和黑色背心、眉眼弯弯的照片，还有一张视频通话截图。截图里，宝在这边，小刚在右上角的小窗。'
      ],
      pullquote: '一月的存档，从可爱的你开始。',
      detail: '放大这一月 · 3 张',
      photos: [
        { src: 'assets/photos/jan_plush.webp', alt: '小圆抱着蓝灰色的毛绒玩偶近景', caption: '抱着玩偶的宝贝，可爱加倍。', reelLine: '一月的第一眼，是抱着玩偶的宝贝。', reelNote: '新年的第一份甜，是宝凑近镜头的样子。', reelDate: '' },
        { src: 'assets/photos/jan_smile.webp', alt: '白衬衫黑色背心、低头笑的女孩', caption: '低头的那一下，笑得很甜。', reelLine: '你一低头，我的心也跟着软了。', reelNote: '这张笑，我想放在一月的第一页。', reelDate: '' },
        { src: 'assets/photos/jan_midnight-call.webp', alt: '一月一日零时的视频通话截图，小圆在主画面，小刚在右上角小窗', caption: '一月一日的零点，视频里的我们。', reelLine: '零点的视频里，有宝，也有小刚。', reelNote: '2026 年 1 月 1 日零点，视频里的那一刻，像一张特别的新年合照。', reelDate: '2026.01.01 00:00:01' }
      ]
    },
    {
      id: 'february', month: 2, monthEn: 'FEBRUARY', tone: 'blush', layout: 'reverse',
      dateLabel: '二月 · 2026', dateNote: '',
      kicker: '二月，是双倍的可爱暴击',
      titleLines: [{ text: '猫耳和蝴蝶结，' }, { text: '都很适合宝贝。', accent: true }],
      body: [
        '二月的相册里，是宝贝的两张贴纸自拍。第一张是偏暗的光线，猫耳旁画着粉色的蝴蝶结，脸颊上还有卷卷的小图案，小宝抬起一只手，微微歪着头。',
        '第二张换成了浅色系的白色小胡须，旁边还趴着一只小动物贴纸。小圆托着脸，眼睛直直地看向镜头。两张都舍不得删，索性都放进来，让二月承担双份的可爱。'
      ],
      pullquote: '这组照片，我可以看很多遍。',
      detail: '放大这一月 · 2 张',
      photos: [
        { src: 'assets/photos/feb_cat-bow.webp', alt: '带粉色蝴蝶结和卷纹贴纸的猫耳自拍', caption: '蝴蝶结猫耳，歪头杀。', reelLine: '蝴蝶结一戴，谁都赢不了你。', reelNote: '这张跟上张放在一起，才是完整的二月。' },
        { src: 'assets/photos/feb_cat-whiskers.webp', alt: '带小胡须和小熊贴纸的猫耳自拍', caption: '还有一只小胡须版本。', reelLine: '猫耳很可爱，但没你可爱。', reelNote: '晚安二月的理由，又多了一个。' }
      ]
    },
    {
      id: 'march', month: 3, monthEn: 'MARCH', tone: 'sage', layout: 'collage',
      dateLabel: '2026.03.13 18:46', dateNote: '',
      kicker: '三月，白色花束和你的笑',
      titleLines: [{ text: '花很好看，' }, { text: '但你笑起来更好看。', accent: true }],
      body: [
        '白色的小花束占了画面左边一大半，小圆捧着花，眼睛弯起来，笑得特别明亮。',
        '这是视频通话里的截图：左上角还有一小格，是小刚在镜头另一端看宝。虽然隔着屏幕，却被宝贝的快乐传染了一整晚。'
      ],
      pullquote: '花束送给你，笑容我收藏。',
      detail: '放大这一月 · 1 张',
      photos: [
        { src: 'assets/photos/mar_flowers.webp', alt: '视频通话里捧着白色花束、露齿笑的女孩', caption: '手机那一头，你抱着白色花束。', reelLine: '白色花束配你的笑，三月一下明亮了。', reelNote: '记住这时刻：你在镜头那边笑得很好看，我在这边也笑了。' }
      ]
    },
    {
      id: 'april', month: 4, monthEn: 'APRIL', tone: 'mist', layout: 'editorial',
      dateLabel: '四月 · 2026', dateNote: '',
      kicker: '四月，有一块屏幕里的可爱',
      titleLines: [{ text: '四月的小记录，' }, { text: '游戏里的可爱宝贝。', accent: true }],
      body: [
        '这一月存了一张洛克王国的游戏截图：蓝天、海水、码头，还有画风软乎乎的小人，中间的小角色周围飘着粉色的爱心，连角色都透着可爱的劲儿。',
        '这是咱们一起玩过的游戏。'
      ],
      pullquote: '连游戏截图，都是粉色的。',
      detail: '放大这一月 · 1 张',
      photos: [
        { src: 'assets/photos/apr_game.webp', alt: '游戏截图，人偶风格的小角色周围飘着粉色爱心', caption: '游戏里的粉色泡泡，也存一下。', reelLine: '把宝贝的游戏碎片也收藏，四月就很完整。', reelNote: '把宝的游戏碎片也收好。小圆当时玩的是哪个角色？愿意讲给小刚听吗？' }
      ]
    },
    {
      id: 'may', month: 5, monthEn: 'MAY', tone: 'tide', tint: 'garden', layout: 'reverse', visualLayout: 'panorama',
      dateLabel: '五月 · 2026', dateNote: '',
      kicker: '五月，补上最珍贵的一张合照',
      titleLines: [{ text: '五月这一页，' }, { text: '终于有了我们。', accent: true }],
      body: [
        '原本空着的五月，被宝贝补上了一张合照。绿植爬满了墙面，身后的柜子和角落五颜六色，小圆、小刚，还有小雨在一起，抬头看向镜头。',
        '这是这一册里很特别的一格：不再只是单独的自拍或视频小窗，而是真真切切站在一起。三个人都笑得很好看，五月也因此有了最温暖的落点。'
      ],
      pullquote: '五月的空白，被“我们”填满了。',
      detail: '放大五月的合照',
      photos: [
        { src: 'assets/photos/may_group.webp', fit: 'natural', alt: '小圆、小刚和一位小朋友在绿植与彩色墙面前抬头看镜头的合照', caption: '五月的合照：宝、小刚，还有身旁的小朋友。', reelLine: '五月的空白，被我们站在一起的这一张填满了。', reelNote: '绿植、彩色墙面与花纹地毯，还有宝和小刚同框的这一瞬。', reelDate: '' }
      ]
    },
    {
      id: 'june', month: 6, monthEn: 'JUNE', tone: 'summer', layout: 'collage',
      dateLabel: '六月 · 2026', dateNote: '',
      kicker: '六月，一组暗调氛围感',
      titleLines: [{ text: '安安静静的，' }, { text: '也闪闪发光。', accent: true }],
      body: [
        '六月一下子存了四张宝贝的自拍。一张侧躺着，脸贴着靠枕，眼神软乎乎的；一张用手托着脸贴近镜头，眼睛像藏着很多话。',
        '还有两张是偏暗的氛围感特写：一张低头浅笑，光线落在半边脸上；另一张侧望，嘴角藏着小小的笑意。灯光不亮，可每一张里的小圆都很清楚。',
        '四张拼起来，便成了六月最柔软的底色。'
      ],
      pullquote: '四张照片，四种被你可爱到的角度。',
      detail: '放大这一月 · 4 张',
      photos: [
        { src: 'assets/photos/jun_closeup.webp', alt: '托脸贴近镜头的方形自拍', caption: '托着脸，就这样看着镜头。', reelLine: '托着脸的你，让六月静了下来。', reelNote: '这一组从这张开始，暗调也藏不住你的眼睛。' },
        { src: 'assets/photos/jun_rest.webp', alt: '侧躺着、脸贴在靠枕上的自拍', caption: '靠着休息，像一只乖小猫。', reelLine: '安安静静的你，也想悄悄存好。', reelNote: '和上一张放在一起，刚好是两种不一样的放松。' },
        { src: 'assets/photos/jun_glance.webp', alt: '暗调近景特写，女孩侧望，嘴角微弯', caption: '侧着脸，笑意偷偷冒出来。', reelLine: '你没有看镜头，我却一直在看。', reelNote: '光线柔柔的，落在半边脸上，刚刚好。' },
        { src: 'assets/photos/jun_smile.webp', alt: '暗调近景自拍，女孩低头浅笑', caption: '低头浅笑，比夏天更让人心动。', reelLine: '四张的最后一张，是很好看的你。', reelNote: '把这一张留在六月的末尾，像一句轻轻的晚安。' }
      ]
    },
    {
      id: 'july', month: 7, monthEn: 'JULY', tone: 'dusk', layout: 'editorial',
      dateLabel: '七月 · 2026', dateNote: '',
      kicker: '七月，夜宵和认真吃饭的日常',
      titleLines: [{ text: '美食和可爱的宝，' }, { text: '都让人开心。', accent: true }],
      body: [
        '七月四日晚上十点多，小圆坐在桌边，手里捧着一份小食，回头看向镜头。另一张是摆在白色餐盘里的饭菜，颜色配得挺好看。',
        '这两张像是日常里随手丢给对方的一帧：“在吃东西呢”“今天吃得还不错”。日子很长，认真吃饭的小片段也想记下来。'
      ],
      pullquote: '好好吃饭的人，很认真地在生活。',
      detail: '放大这一月 · 2 张',
      photos: [
        { src: 'assets/photos/jul_snack.webp', alt: '夜宵桌前捧着食物、笑着回头看的女孩', caption: '七月四日的这一份小开心。', reelLine: '夜宵要趁热吃，可爱要立刻保存。', reelNote: '很有生活气息的一张：手里有吃的，脸上有笑。', reelDate: '2026.07.04 22:06:18' },
        { src: 'assets/photos/jul_meal.webp', alt: '白色餐盘里的餐食照片', caption: '这一餐，配色还不错。', reelLine: '认真吃饭的日常，也拍下来记一笔。', reelNote: '认真吃饭的日常，也拍下来记一笔。', reelDate: '' }
      ]
    },
    {
      id: 'august', month: 8, monthEn: 'AUGUST', tone: 'citrus', layout: 'reverse',
      dateLabel: '八月 · 2026', dateNote: '',
      kicker: '八月，甜度很高的粉色',
      titleLines: [{ text: '八月是粉色，' }, { text: '还有可爱的宝贝。', accent: true }],
      body: [
        '粉色的背景，粉色的贴纸，小圆戴着毛茸茸的猫耳，双手在脸侧比出一个小手势，鼻尖还有一颗小白心。眼睛圆圆的，表情乖乖的，像在等着被宝夸。',
        '看完这张，才明白为什么心情不好时，翻一翻相册就会好起来。'
      ],
      pullquote: '想把这一格粉色，单独收藏。',
      detail: '放大这一月 · 1 张',
      photos: [
        { src: 'assets/photos/aug_pink.webp', alt: '粉色拼贴风自拍：猫耳、脸颊小爱心与猫爪贴纸', caption: '粉色猫耳，可爱超标。', reelLine: '八月是汽水味的，也是桃子味的。', reelNote: '这张的色调太甜了，适合放在夏天快结束的时候。' }
      ]
    },
    {
      id: 'september', month: 9, monthEn: 'SEPTEMBER', tone: 'honey', layout: 'collage',
      dateLabel: '2026.09.12 21:55', dateNote: '',
      kicker: '九月，隔着屏幕见一面',
      titleLines: [{ text: '想念隔着屏幕，' }, { text: '也藏不住。', accent: true }],
      body: [
        '九月中旬的晚上，截图里宝贝对着镜头做鬼脸，鼓着嘴，眼睛微微闭着。右上角那格小小的画面，是视频另一头的小刚。',
        '这样的时刻没有精致构图，甚至有一点点糊。可正是这些不加修饰的瞬间，让普通的晚上变得值得记住。'
      ],
      pullquote: '信号连接的是屏幕，不是想见面的心。',
      detail: '放大这一月 · 1 张',
      photos: [
        { src: 'assets/photos/sep_call.webp', alt: '九月视频通话截图，小圆靠近镜头鼓嘴', caption: '通话里的鬼脸，专属于最亲近的人。', reelLine: '宝一鼓嘴，这一天的累就散了。', reelNote: '九月十二日晚上，那格小画面里，我们还在聊。' }
      ]
    },
    {
      id: 'october', month: 10, monthEn: 'OCTOBER', tone: 'maple', layout: 'editorial',
      dateLabel: '十月 · 2026', dateNote: '',
      kicker: '十月，把日常生活和美好祝愿都收藏',
      titleLines: [{ text: '有可可爱爱，' }, { text: '也有好好祝福。', accent: true }],
      body: [
        '十月初的视频里，小圆顶着刚睡醒似的头发凑近镜头，眼睛从大镜片后面看过来；右上角，小刚笑得正开心。这样放得开的瞬间，只在信任的人面前才看得到。',
        '另一张漂亮的红色祝福图，上面写着“十全十美、万事如意、平安喜乐、幸福美满”。不管在哪里遇到它，都想借这个意头，祝屏幕里的宝一直被温柔照顾。'
      ],
      pullquote: '十月的愿望很简单：你开心就好。',
      detail: '放大这一月 · 2 张',
      photos: [
        { src: 'assets/photos/oct_call.webp', alt: '十月视频通话截图，女孩戴眼镜贴近镜头，右上角为男生的小画面', caption: '搞笑表情，和那边笑得很开心的我。', reelLine: '你在这里做鬼脸，我在这里偷偷笑。', reelNote: '十月四日的这张，是很真实又很亲近的一格。', reelDate: '2026.10.04 14:34:01' },
        { src: 'assets/photos/oct_card.webp', alt: 'AI生成的中式红色祝福卡片，上书十全十美、平安喜乐', caption: '十全十美，平安喜乐。', reelLine: '把好彩头留给你，把祝福写进相册。', reelNote: '这张图片上有 AI 生成水印。十月收录了一页红红火火的祝福。', reelDate: '' }
      ]
    },
    {
      id: 'november', month: 11, monthEn: 'NOVEMBER', tone: 'ember', layout: 'reverse',
      dateLabel: '2026.11.15 / 11.17 / 11.21', dateNote: '',
      kicker: '十一月，甜品、晚间通话和贴贴',
      titleLines: [{ text: '甜品很甜，' }, { text: '比不过我和宝同框。', accent: true }],
      body: [
        '十一月也是素材很丰富的一个月。十五日那两张手里举着两份甜点，一份白白的、一份撒着开心果碎；十七日晚上，是一张视频通话截图，小刚在这头笑，小圆在右上角的小窗里。',
        '最想多看几遍的是二十一日的那张合照。宝贝和小刚挨得很近，眼镜几乎碰到一起，镜头从上往下俯拍。没有摆得像样，却比很多精修图都更珍贵。',
        '看到这张的时候，会真切觉得：这一年，幸好有你在。'
      ],
      pullquote: '相册翻到最后，最喜欢“我们”这一格。',
      detail: '放大这一月 · 3 张',
      photos: [
        { src: 'assets/photos/nov_us.webp', alt: '两个人的俯拍合照，都戴眼镜，挨得很近', caption: '十一月二十一日，我们同框。', reelLine: '这是我最喜欢的一张：我们。', reelNote: '相机原始记录：2026 年 11 月 21 日 18:01，两人都穿紫色系毛衣，挨得很近。', reelDate: '2026.11.21 18:01:20' },
        { src: 'assets/photos/nov_dessert.webp', alt: '两人的手各举一份白色甜点，一份撒有开心果碎', caption: '十一月十五日的两份甜点，宝贝一份，小刚一份。', reelLine: '甜品一人一份，开心也一人一份。', reelNote: '白色奶油和开心果碎，甜点也要成双成对地出现。', reelDate: '2026.11.15 21:22:31' },
        { src: 'assets/photos/nov_call.webp', alt: '十一月视频通话截图，小刚在这头笑，小圆在右上角的小窗', caption: '十一月十七日，通话里笑得眼睛都眯了。', reelLine: '睡前看到宝贝的脸，就很开心。', reelNote: '镜头这边是小刚，上面小窗里是小圆。嘴角咧这么高，自己都没意识到。', reelDate: '2026.11.17 22:15:33' }
      ]
    },
    {
      id: 'december', month: 12, monthEn: 'DECEMBER', tone: 'winterberry', layout: 'collage',
      dateLabel: '十二月 · 2026', dateNote: '',
      kicker: '十二月，把这组照片放在年尾',
      titleLines: [{ text: '年末的愿望：' }, { text: '继续有你的照片可以存。', accent: true }],
      body: [
        '十二月宝贝留了三张漂漂亮亮的照片。第一张戴着黑色蝴蝶结发饰，靠着毛绒玩偶比耶；第二张戴了毛绒猫耳和白色蕾丝发箍，从门后探出头；第三张多了红白圣诞帽，双手托着脸。',
        '从蝴蝶结到圣诞帽，把十二月过成了一场换装小游戏。这一年最后一页，当然还要写小圆。'
      ],
      pullquote: '十二个月翻完了，最喜欢的人还在下一页。',
      detail: '放大这一月 · 3 张',
      photos: [
        { src: 'assets/photos/dec_hat.webp', alt: '戴红白圣诞帽、双手托腮的年末自拍', caption: '圣诞帽已就位，新年还会远吗？', reelLine: '年末的眼里，还是一片亮晶晶。', reelNote: '把这顶小红帽留在十二月，也把新年的第一声祝福送给你。' },
        { src: 'assets/photos/dec_ears.webp', alt: '戴毛绒猫耳与白色蕾丝发箍，从门后探身的女孩', caption: '门后探出的小猫咪。', reelLine: '你从门后探出头，这一年就完整了。', reelNote: '白色蕾丝和毛茸茸的猫耳，把十二月装点得可可爱爱。' },
        { src: 'assets/photos/dec_peace.webp', alt: '戴黑色蝴蝶结发饰、靠着毛绒玩偶比耶的女孩', caption: '和毛绒玩偶一起比耶。', reelLine: '这一年的最后一页，还是舍不得移开眼。', reelNote: '第一张蝴蝶结，最后一张也还是你。' }
      ]
    }
  ],

  letter: {
    header: 'ENVOI · FROM CHI GU TO BAO BEI',
    overline: '写到最后，小刚想对宝贝说',
    title: '这一年，谢谢小圆在。',
    salutation: '亲爱的宝贝：',
    paragraphs: [
      '把这批照片按月份理了一遍，才发现原来有这么多关于小圆的瞬间。有笑得甜的，有调皮做鬼脸的，有隔着一块屏幕却仍然很近的。很庆幸，这些都被小刚存下来了。',
      '我们从 2022 年 12 月 30 日走到现在，已经一起走过了四年。这四年里，那些平常的日子，想起来都是暖的。',
      '谢谢宝贝愿意把可爱的一面、放松的一面、搞怪的一面留在镜头里。小刚希望，以后也一直是那个可以看到你这些样子的人。',
      '新的一年，也没有太大的野心。希望我的宝贝平安、健康，开心的时候可以放心大笑，有心事也愿意讲给小刚听。想去吃的好吃的，小刚陪你排队；想买的花，小刚给你带回来；想在镜头前做鬼脸，小刚还是第一个捧场的人。',
      '从四季的照片，到五月补上的那一张合照，我们的故事还在继续。下一个周末、下一个四季、下一个新年，小刚都还想和宝贝一起。'
    ],
    signoff: '一直爱你的小刚',
    dateLine: '2026 年 12 月 31 日 · 跨年夜',
    ps: 'P.S. 小圆，2027 年也要继续和小刚在一起呀。'
  },

  finale: {
    overline: 'NEW YEAR\'S EVE · 2026 — 2027',
    beforeLead: '这一年翻到尾页，故事却不想结束。',
    beforeAccent: ['下一页，', '小刚还想牵着宝贝。'],
    countdownLabel: '距离',
    countdownLine: '把没说完的喜欢，留给小刚和小圆的 2027 慢慢讲。',
    previewLabel: '提前点亮今晚的烟花',
    previewNote: '烟花只是提前看，零点还是准时到来',
    returnLabel: '回到零点倒计时',
    afterOverline: 'HAPPY NEW YEAR · 2027',
    afterTitle: [{ text: '新年快乐，' }, { text: '今年还要有你。', accent: true }],
    afterCopy: '2026，谢谢宝贝出现在小刚的相册里。2027，小圆，请继续和我一起，把平常的日子存成回忆。',
    againLabel: '再放一场烟花',
    // Shared hopes for the new year, drawn from the wishes already written in this album.
    newYear: {
      name: '小刚与小圆',
      hope: '平安喜乐，年年有你我',
      split: 5,
      description: '零点前最后 5 秒是粒子倒数；零点后自动播放《鲸过零点》，第 17 秒亮起我们的名字，片尾落下这句期许。'
    },
    footerLeft: '一页 · 一年 · 给小圆与小刚',
    footerCenter: '2026 → 2027',
    footerRight: 'ALL MY LOVE, FOR THE NEXT YEAR'
  }
};
