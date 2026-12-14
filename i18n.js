// English / 中文. The language comes from ?lang=en|zh, then the reader's last choice, then the browser.
// Static text uses data-i18n="key" (text), data-i18n-html="key" (trusted markup from this file),
// data-i18n-ph="key" (placeholder) and data-i18n-aria="key" (aria-label). Scripts use I18N.t('key').
(function () {
  const STR = {
    // Layout
    'brand.name': ['Three Bridges', '三桥'],
    'brand.tag': ['Read · Discuss · Write', '阅读 · 交流 · 写作'],
    'nav.community': ['Community', '社区'],
    'nav.write': ['Write', '投稿'],
    'nav.ftl': ['Fang Tianliang', '方天亮作品'],
    'nav.reading': ['Reading Together', '共读'],
    'nav.membership': ['Membership', '会员'],
    'nav.signin': ['Sign in', '登录'],
    'nav.menu': ['Menu', '菜单'],
    'nav.switch': ['中文', 'English'],
    'nav.switch_label': ['Read this site in Chinese', 'Read this site in English'],
    'foot.note': ['An open platform for readers and writers, bridging East & West, tradition & modernity, science & faith.', '一个开放的读者与作者平台，连接东方与西方、传统与现代、科学与信仰。'],
    'foot.community': ['Community', '社区'],
    'foot.browse': ['Community works', '社区作品'],
    'foot.write': ['Write for us', '投稿'],
    'foot.account': ['Your account', '我的账户'],
    'foot.ftl': ['Fang Tianliang', '方天亮'],
    'foot.videos': ['Videos', '视频'],
    'foot.stories': ['Stories', '故事'],
    'foot.books': ['Books', '图书'],
    'foot.health': ['Health & Wellness', '健康苑'],
    'foot.growth': ['Inner Growth', '内在成长'],
    'foot.connect': ['Connect', '联系'],
    'foot.reading': ['Reading Together', '共读'],
    'foot.membership': ['Membership', '会员'],
    'foot.privacy': ['Privacy', '隐私'],
    'foot.terms': ['Terms', '条款'],
    'foot.copy': ['© 2026 Three Bridges', '© 2026 三桥'],

    // Homepage
    'home.intro': ['The world urges us to go faster,<br>higher and stronger.<br>Few invite us to pause.', '世界催促我们更快、<br>更高、更强。<br>很少有人邀请我们停下来。'],
    'home.h1': ['Pause. Take a moment.', '停一停，静一静。'],
    'home.bridges.h': ['Build the Three Bridges:', '共建三座桥梁：'],
    'home.lede': ['Read, discuss and write together.<br>Explore traditional wisdom. Reflect on modern civilisation.', '一起阅读、交流、写作。<br>探索传统智慧，反思现代文明。'],
    'home.feat': ['Start here', '从这里开始'],
    'home.feat.community': ['Community works', '社区作品'],
    'home.feat.write': ['Write for us', '我要投稿'],
    'home.feat.videos': ['Videos', '视频'],
    'home.cards': ['Works &amp; Community', '作品与社区'],
    'home.card1.h': ['Community Works', '社区作品'],
    'home.card1.p': ['Essays, stories and poems by our readers', '读者写的文章、故事和诗歌'],
    'home.card2.h': ['Write &amp; Publish', '写作与发表'],
    'home.card2.p': ['Share your work – our editors review it and help it reach readers', '分享您的作品——编辑审阅后与读者见面'],
    'home.card3.h': ['Fang Tianliang’s Works', '方天亮作品'],
    'home.card3.p': ['Videos, stories and books from our founding author', '创始作者的视频、故事和图书'],
    'home.latest.eyebrow': ['From the community', '来自社区'],
    'home.latest.h': ['New voices', '新的声音'],
    'home.latest.all': ['See all community works', '查看全部社区作品'],
    'home.latest.empty': ['The first community works are on their way. Yours could be one of them.', '第一批社区作品即将发表——也许就是您的。'],
    'home.welcome': ['Welcome to', '欢迎来到'],
    'home.name': ['Three Bridges', '三桥'],
    'home.bridges': ['East <span>&amp;</span> West · Tradition <span>&amp;</span> Modernity · Science <span>&amp;</span> Faith', '东方<span>与</span>西方 · 传统<span>与</span>现代 · 科学<span>与</span>信仰'],
    'home.quote': ['An open home for readers and writers. May we pause amid the noise, share what we have learned, listen to one another – and find our way home <em>together.</em>', '一个属于读者与作者的开放家园。愿我们在喧嚣中停下脚步，分享所学，彼此倾听——<em>一起</em>找到回家的路。'],
    'home.how.eyebrow': ['Become an author', '成为作者'],
    'home.how.h': ['From reader to author, <em>in three steps.</em>', '从读者到作者，<em>只需三步。</em>'],
    'home.how.1h': ['Join', '加入'],
    'home.how.1p': ['Sign in with your email – no password. Comment and join the discussion.', '用电子邮箱登录，无需密码。即可评论、参与讨论。'],
    'home.how.2h': ['Write', '写作'],
    'home.how.2p': ['Write an essay, story, poem or book chapter, in English or Chinese.', '用中文或英文写文章、故事、诗歌或书稿章节。'],
    'home.how.3h': ['Publish', '发表'],
    'home.how.3p': ['Our editors read every piece and publish it under your name, on your own author page.', '编辑会认真阅读每篇投稿，以您的名字发表在您的作者主页上。'],
    'home.how.cta': ['Start writing', '开始写作'],
    'home.pillars.eyebrow': ['From our founding author', '创始作者作品'],
    'home.pillars.h': ['Five paths to reflection', '五条反思之路'],
    'home.p1': ['Watch', '看世界'], 'home.p1d': ['News &amp; history, reinterpreted', '新闻与历史的再解读'],
    'home.p2': ['Listen', '听故事'], 'home.p2d': ['Real stories, timeless lessons', '真实的故事，永恒的启示'],
    'home.p3': ['Read', '读图书'], 'home.p3d': ['Books beyond the headlines', '超越头条的阅读'],
    'home.p4': ['Health', '健康苑'], 'home.p4d': ['Body, mind and life in balance', '身、心与生活的平衡'],
    'home.p5': ['Grow', '内在成长'], 'home.p5d': ['One book, a circle of readers', '一本书，一群读者'],
    'home.watch.eyebrow': ['<span class="num">01</span> Watch Videos', '<span class="num">01</span> 看视频'],
    'home.watch.h': ['News records the present. <em>Reflection reveals the future.</em>', '新闻记录当下，<em>反思揭示未来。</em>'],
    'home.watch.p': ['Every day, the world gives us news. FTL asks what lies behind it — what it reveals about human nature, and what it tells us about civilization. We reinterpret news, technology, history and life.', '世界每天都在发生新闻。方天亮追问其背后的意义——它揭示了怎样的人性，又讲述了怎样的文明。我们重新解读新闻、科技、历史与人生。'],
    'home.watch.a': ['Explore videos', '观看视频'],
    'home.listen.eyebrow': ['<span class="num">02</span> Listen to Stories', '<span class="num">02</span> 听故事'],
    'home.listen.h': ['Real stories. Real lives. <em>Timeless lessons.</em>', '真实的故事，真实的人生，<em>永恒的启示。</em>'],
    'home.listen.p': ['Through real human stories, we search for the deeper meaning of life. Listen to the experiences of others, reflect on their choices, and discover new perspectives on your own.', '通过真实的人物故事，探寻生命更深的意义。聆听他人的经历，思考他们的选择，为自己的人生找到新的视角。'],
    'home.listen.a': ['Listen to stories', '收听故事'],
    'home.read.eyebrow': ['<span class="num">03</span> Read Books', '<span class="num">03</span> 读图书'],
    'home.read.h': ['Books invite us to look <em>beyond the headlines.</em>', '书籍邀请我们<em>看得比头条更远。</em>'],
    'home.read.p': ['Through history, human stories and traditional wisdom, we explore modern civilization and life’s deeper questions.', '借由历史、人物故事与传统智慧，探索现代文明与人生的深层问题。'],
    'home.read.a': ['Read more books', '阅读更多图书'],
    'home.health.eyebrow': ['<span class="num">04</span> Health &amp; Wellness', '<span class="num">04</span> 健康苑'],
    'home.health.h': ['Health is not just the <em>absence of disease.</em>', '健康不只是<em>没有疾病。</em>'],
    'home.health.p': ['Modern medicine treats illness. Traditional wisdom explores the balance of body, mind and life. Here, we bring both perspectives together to explore healthier living.', '现代医学治疗疾病，传统智慧探索身、心与生活的平衡。在这里，我们结合两种视角，探索更健康的生活。'],
    'home.health.a': ['Explore health &amp; wellness', '探索健康苑'],
    'home.growth.eyebrow': ['<span class="num">05</span> Inner Growth · Online Reading Together', '<span class="num">05</span> 内在成长 · 线上共读'],
    'home.growth.h': ['One book. A circle of readers. <em>A shared journey.</em>', '一本书，一群读者，<em>一段同行的旅程。</em>'],
    'home.growth.pull': ['A book read alone can bring knowledge. Read together, it may change a life.', '独自读书，可以增长知识；一起读书，也许能改变人生。'],
    'home.growth.p': ['This is more than reading aloud. It is a journey of companionship, shared reflection and growth — where we hope more people find friendship, find direction, and discover their own way home.', '这不只是朗读，而是一段彼此陪伴、共同反思与成长的旅程——愿更多人在这里找到友谊、找到方向，找到回家的路。'],
    'home.growth.a': ['Join the inner growth', '加入共读'],
    'home.member.eyebrow': ['Membership', '会员'],
    'home.member.h': ['Walk this path with us.', '与我们同行。'],
    'home.member.p': ['Become a member to support Three Bridges and keep reading, writing and growing together.', '成为会员，支持三桥，一起阅读、写作与成长。'],
    'home.member.a': ['See membership plans', '查看会员方案'],
    'tag.featured': ['Featured', '精选'],
    'tag.latest': ['Latest', '最新'],

    // Shared community words
    'cat.all': ['All', '全部'],
    'cat.essay': ['Essay', '散文随笔'],
    'cat.story': ['Story', '故事'],
    'cat.poetry': ['Poetry', '诗歌'],
    'cat.reflection': ['Reflection', '思考'],
    'cat.health': ['Health & Wellness', '健康'],
    'cat.book': ['Book chapter', '书稿章节'],
    'lang.all': ['Both languages', '全部语言'],
    'lang.en': ['English', '英文'],
    'lang.zh': ['中文', '中文'],
    'status.draft': ['Draft', '草稿'],
    'status.submitted': ['With the editors', '审阅中'],
    'status.published': ['Published', '已发表'],
    'status.rejected': ['Sent back', '已退回'],
    'by': ['by', '作者'],
    'comments.n': ['{n} comments', '{n} 条评论'],
    'comments.one': ['1 comment', '1 条评论'],
    'loading': ['Loading…', '加载中…'],
    'save': ['Save', '保存'],
    'cancel': ['Cancel', '取消'],
    'delete': ['Delete', '删除'],
    'edit': ['Edit', '编辑'],

    // Community page
    'community.eyebrow': ['Community', '社区'],
    'community.h': ['Works by our readers, <em>for our readers.</em>', '读者写给读者的<em>作品。</em>'],
    'community.lede': ['Essays, stories, poems and reflections in English and Chinese – each one read by our editors before it appears here.', '中英文的散文、故事、诗歌与思考——每一篇都经编辑审阅后发表。'],
    'community.write': ['Write for us', '我要投稿'],
    'community.search': ['Search titles, summaries and authors', '搜索标题、简介或作者'],
    'community.count': ['{n} works', '{n} 篇作品'],
    'community.count1': ['1 work', '1 篇作品'],
    'community.empty': ['Nothing here yet. Be the first to publish – <a href="write.html">write something</a>.', '这里还没有作品。成为第一位作者——<a href="write.html">开始写作</a>。'],
    'community.more': ['Show more', '显示更多'],

    // Work page
    'work.notfound': ['We couldn’t find that work. It may not be published yet.', '找不到这篇作品，可能尚未发表。'],
    'work.browse': ['Browse community works', '浏览社区作品'],
    'work.preview': ['Preview – only you and the editors can see this until it’s published.', '预览——发表前只有您和编辑可以看到。'],
    'work.about': ['About the author', '关于作者'],
    'work.more_by': ['More by {name}', '{name} 的更多作品'],
    'work.edit': ['Edit this work', '编辑作品'],

    // Comments
    'c.h': ['Discussion', '讨论'],
    'c.empty': ['No comments yet. Start the conversation.', '还没有评论，来说第一句吧。'],
    'c.ph': ['Share your thoughts – be kind and stay on topic.', '分享您的想法——请友善并围绕主题。'],
    'c.post': ['Post comment', '发表评论'],
    'c.signin': ['<a href="account.html?next={next}">Sign in</a> to join the discussion.', '<a href="account.html?next={next}">登录</a>后参与讨论。'],
    'c.report': ['Report', '举报'],
    'c.reported': ['Thanks – an editor will look at it.', '谢谢，编辑会处理。'],
    'c.report_q': ['Why are you reporting this comment?', '您举报这条评论的原因是？'],
    'c.hide': ['Hide', '隐藏'],
    'c.show': ['Show', '恢复'],
    'c.hidden': ['Hidden by an editor', '已被编辑隐藏'],
    'c.delete_q': ['Delete your comment?', '删除您的评论？'],

    // Account
    'acct.h': ['Sign in or join', '登录或注册'],
    'acct.lede': ['Enter your email and we’ll send you a 6-digit code. New here? This creates your free account.', '输入电子邮箱，我们会发送 6 位登录码。第一次来？这会为您创建免费账户。'],
    'acct.email': ['Email address', '电子邮箱'],
    'acct.send': ['Email me a code', '发送登录码'],
    'acct.code': ['6-digit code', '6 位登录码'],
    'acct.code_sent': ['We’ve sent a code to {email}. It works for 10 minutes.', '登录码已发送至 {email}，10 分钟内有效。'],
    'acct.verify': ['Sign in', '登录'],
    'acct.other': ['Use a different email', '换一个邮箱'],
    'acct.terms': ['By joining you agree to our <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.', '加入即表示您同意我们的<a href="terms.html">条款</a>和<a href="privacy.html">隐私政策</a>。'],
    'acct.hello': ['Hello, {name}', '您好，{name}'],
    'acct.profile': ['Your author profile', '作者资料'],
    'acct.profile_help': ['This is what readers see on your author page.', '读者会在您的作者主页看到这些信息。'],
    'acct.name': ['Name shown to readers', '笔名 / 显示名称'],
    'acct.bio': ['A few words about you', '个人简介'],
    'acct.pref_lang': ['Preferred language', '偏好语言'],
    'acct.saved': ['Saved.', '已保存。'],
    'acct.view_page': ['View your author page', '查看我的作者主页'],
    'acct.works': ['Your works', '我的作品'],
    'acct.no_works': ['You haven’t written anything yet.', '您还没有写作品。'],
    'acct.new': ['Write something new', '写新作品'],
    'acct.editor': ['Editor’s desk', '编辑台'],
    'acct.signout': ['Sign out', '退出登录'],
    'acct.note': ['Editor’s note:', '编辑留言：'],

    // Write
    'w.h_new': ['Write for Three Bridges', '为三桥写作'],
    'w.h_edit': ['Edit your work', '编辑作品'],
    'w.lede': ['Save as many drafts as you like. When it’s ready, send it to the editors – they read every piece and will publish it or send it back with a note.', '草稿可随时保存。完成后提交给编辑——编辑会阅读每一篇，发表或附上建议退回。'],
    'w.title': ['Title', '标题'],
    'w.summary': ['Short summary (shown on cards)', '简介（显示在作品卡片上）'],
    'w.lang': ['Language', '语言'],
    'w.cat': ['Kind of work', '作品类型'],
    'w.body': ['Your text', '正文'],
    'w.body_help': ['Leave a blank line between paragraphs. Start a line with ## for a heading, or > for a quotation.', '段落之间空一行。行首加 ## 表示小标题，加 > 表示引文。'],
    'w.save': ['Save draft', '保存草稿'],
    'w.submit': ['Send to the editors', '提交编辑审阅'],
    'w.saved': ['Draft saved.', '草稿已保存。'],
    'w.submitted': ['Sent to the editors. We’ll publish it or get back to you with a note.', '已提交编辑。我们会发表或留言给您。'],
    'w.published_warn': ['This work is published. Saving changes sends it back to the editors, and it’s hidden until they approve it again.', '这篇作品已发表。保存修改后会重新提交审阅，审阅通过前将暂时隐藏。'],
    'w.delete_q': ['Delete this work for good?', '确定永久删除这篇作品？'],
    'w.words': ['{n} characters', '{n} 字'],
    'w.signin': ['<a href="account.html?next=write.html">Sign in</a> to write. It’s free, and you only need an email address.', '请先<a href="account.html?next=write.html">登录</a>后写作。免费，只需电子邮箱。'],
    'w.guidelines': ['Our guidelines: original work only, be respectful, no advertising. Health writing should not replace a doctor’s advice.', '投稿须知：仅限原创，尊重他人，不含广告。健康类文章不能替代医生的建议。'],

    // Author page
    'author.since': ['Writing on Three Bridges since {date}', '{date} 加入三桥'],
    'author.works': ['Published works', '已发表作品'],
    'author.none': ['No published works yet.', '暂无已发表作品。'],
    'author.notfound': ['We couldn’t find that author.', '找不到这位作者。'],

    // Editor's desk
    'ed.h': ['Editor’s desk', '编辑台'],
    'ed.lede': ['Works waiting for review, and comments readers have reported.', '待审阅的作品，以及读者举报的评论。'],
    'ed.queue': ['Waiting for review', '待审阅'],
    'ed.none': ['Nothing waiting. 🎉', '暂无待审阅作品。🎉'],
    'ed.read': ['Read it', '阅读全文'],
    'ed.note': ['Note to the author (needed when sending back)', '给作者的留言（退回时必填）'],
    'ed.publish': ['Publish', '发表'],
    'ed.reject': ['Send back', '退回'],
    'ed.reported': ['Reported comments', '被举报的评论'],
    'ed.no_reports': ['No reported comments.', '暂无被举报的评论。'],
    'ed.dismiss': ['Keep it', '保留'],
    'ed.reports': ['{n} reports', '{n} 次举报'],
    'edit.on': ['✎ Edit site', '✎ 编辑网站'],
    'edit.off': ['✓ Done editing', '✓ 完成编辑'],
    'edit.hint': ['Click any text to change it. Changes save when you click away. Clear a text to put the original back.', '点击任意文字即可修改，点击别处即自动保存。清空文字即恢复原文。'],
    'edit.saving': ['Saving…', '正在保存…'],
    'edit.saved': ['Saved', '已保存'],
    'edit.reset': ['Original text put back', '已恢复原文'],
    'edit.history': ['History', '修改记录'],
    'edit.lang': ['Editing the English page', '正在编辑中文页面'],
    'ed.text_h': ['Site text changes', '网站文字修改记录'],
    'ed.text_lede': ['Every change made with “Edit site”. Put back undoes one change.', '用“编辑网站”所做的每一处修改。“恢复”可撤销该修改。'],
    'ed.text_none': ['No text has been changed yet.', '还没有修改过文字。'],
    'ed.put_back': ['Put back', '恢复'],
    'ed.builtin': ['(original text)', '（原文）'],
    'err.bad_text': ['That text can’t be saved.', '无法保存该文字。'],
    'err.too_long': ['That text is too long.', '文字过长。'],
    'err.editors_only': ['Only editors can do that.', '仅编辑可以执行此操作。'],
    'ed.only': ['This page is for editors.', '此页面仅供编辑使用。'],
    'ed.submitted': ['Submitted {date}', '提交于 {date}'],

    // Errors from the API
    'err.bad_email': ['Please enter a valid email address.', '请输入有效的电子邮箱。'],
    'err.too_many_codes': ['Too many codes asked for. Please wait an hour and try again.', '请求过于频繁，请一小时后再试。'],
    'err.email_unavailable': ['We couldn’t send the email just now. Please try again later.', '暂时无法发送邮件，请稍后再试。'],
    'err.wrong_code': ['That code isn’t right. Check the email and try again.', '登录码不正确，请检查邮件后重试。'],
    'err.code_expired': ['That code has expired. Ask for a new one.', '登录码已失效，请重新获取。'],
    'err.blocked': ['This account can’t sign in.', '该账户无法登录。'],
    'err.sign_in': ['Please sign in first.', '请先登录。'],
    'err.need_title': ['Please give your work a title.', '请填写标题。'],
    'err.too_short': ['Please write a little more before sending it to the editors.', '内容太短，请再多写一些后提交。'],
    'err.need_note': ['Please write a note telling the author why.', '请给作者留言说明原因。'],
    'err.slow_down': ['That’s a lot at once – please wait a while and try again.', '操作过于频繁，请稍后再试。'],
    'err.empty': ['Please write something first.', '请先输入内容。'],
    'err.not_found': ['Not found.', '未找到。'],
    'err.server': ['Something went wrong. Please try again.', '出了点问题，请重试。'],
    'err.network': ['Can’t reach Three Bridges. Check your connection.', '无法连接，请检查网络。'],
  }

  const pick = () => {
    const url = new URL(location.href)
    const q = url.searchParams.get('lang')
    if (q === 'en' || q === 'zh') { try { localStorage.setItem('lang', q) } catch (e) {} return q }
    try { const s = localStorage.getItem('lang'); if (s === 'en' || s === 'zh') return s } catch (e) {}
    return /^zh\b/i.test(navigator.language || '') ? 'zh' : 'en'
  }
  const lang = pick()
  const i = lang === 'zh' ? 1 : 0
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en'
  document.documentElement.dataset.lang = lang

  // Text editors have retyped ("Edit site"), per key and language. Kept in localStorage so pages
  // show it at once, then refreshed from the server.
  let OV = {}
  try { OV = JSON.parse(localStorage.getItem('site_text') || '{}') || {} } catch (e) {}
  const ov = (key) => { const v = OV[key] && OV[key][lang]; return typeof v === 'string' ? v : null }
  const ORIG = new WeakMap() // built-in HTML of [data-edit] elements

  const t = (key, vars) => {
    const v = STR[key]
    const o = ov(key)
    let s = o !== null ? o : v ? v[i] : key
    if (vars) for (const k in vars) s = s.split(`{${k}}`).join(vars[k])
    return s
  }
  const apply = (root = document) => {
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n) })
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml) })
    root.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh) })
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)) })
    root.querySelectorAll('[data-edit]').forEach((el) => {
      if (!ORIG.has(el)) ORIG.set(el, el.innerHTML)
      const o = ov(el.dataset.edit)
      const want = o !== null ? o : ORIG.get(el)
      if (el.innerHTML !== want) el.innerHTML = want
    })
  }
  // Replace the edited texts and show them (value null = back to the built-in text)
  const setText = (key, value) => {
    OV = { ...OV, [key]: { ...(OV[key] || {}), [lang]: value } }
    if (value === null) delete OV[key][lang]
    try { localStorage.setItem('site_text', JSON.stringify(OV)) } catch (e) {}
    const sel = `[data-i18n="${key}"],[data-i18n-html="${key}"],[data-edit="${key}"]`
    document.querySelectorAll(sel).forEach((el) => {
      if (el.dataset.edit) { const o = ov(key); el.innerHTML = o !== null ? o : ORIG.get(el) ?? el.innerHTML }
      else if (el.dataset.i18n) el.textContent = t(key)
      else el.innerHTML = t(key)
    })
  }
  const original = (el) => (el.dataset.edit ? ORIG.get(el) : el.dataset.i18n ? (STR[el.dataset.i18n] || [])[i] : (STR[el.dataset.i18nHtml] || [])[i])
  if (window.fetch) {
    fetch('/api/text', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d || !d.text) return
      const fresh = JSON.stringify(d.text)
      if (fresh === JSON.stringify(OV)) return
      OV = d.text
      try { localStorage.setItem('site_text', fresh) } catch (e) {}
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply())
      else apply()
    }).catch(() => {})
  }
  const setLang = (l) => {
    try { localStorage.setItem('lang', l) } catch (e) {}
    const url = new URL(location.href)
    url.searchParams.delete('lang')
    location.replace(url.toString())
  }
  const date = (iso) => {
    if (!iso) return ''
    const d = new Date(String(iso).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z'))
    return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  window.I18N = { lang, t, apply, setLang, date, setText, original }
})()
