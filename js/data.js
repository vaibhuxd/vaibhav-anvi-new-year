/* ==========================================================================
   The Anvilicious Archive 02 — Curated Prompts & 2026 Year-in-Review Data
   ========================================================================== */

(function (global) {
  const REF_BASE = 'https://iloveanvi.netlify.app/assets/photos/';

  const PAIR_TOPICS = [
    { id: 'q01', kind: 'truth', label: 'TRUTH 01', tag: 'WHAT WE DID TOGETHER', topic: 'The 2026 Moment You Still Replay' },
    { id: 'q02', kind: 'truth', label: 'TRUTH 02', tag: 'FAVOURITE MEMORY', topic: 'The Memory You Would Freeze Forever' },
    { id: 'q03', kind: 'truth', label: 'TRUTH 03', tag: 'OCTOBER 17 · FIRST MEETING', topic: 'The Day We Finally Met' },
    { id: 'q04', kind: 'truth', label: 'TRUTH 04', tag: 'LATE-NIGHT UNIVERSE', topic: 'Our Video Calls & Little Habits' },
    { id: 'q05', kind: 'truth', label: 'TRUTH 05', tag: 'ICON BEHAVIOUR', topic: 'The Funniest Chaotic Moment' },
    { id: 'q06', kind: 'truth', label: 'TRUTH 06', tag: 'ORDINARY MAGIC', topic: 'Turning a Boring Day Golden' },
    { id: 'q07', kind: 'truth', label: 'TRUTH 07', tag: 'INTO 2027', topic: 'One Chapter We Are Counting Down To' },
    { id: 'q08', kind: 'dare',  label: 'DARE 01',  tag: 'MARRIAGE CONTRACT · CLAUSE 06', topic: 'New Official Marriage Contract Clause' },
    { id: 'q09', kind: 'dare',  label: 'DARE 02',  tag: 'UNFILTERED CONFESSION', topic: 'The Secret You Played Cool About' },
    { id: 'q10', kind: 'dare',  label: 'DARE 03',  tag: 'MIDNIGHT PROMISE', topic: 'A 2027 Dare to Cash In After Midnight' }
  ];

  // Shown when VAIBHAV is selected — every question is about ANVI & their relationship
  const VAIBHAV_PROMPTS = [
    {
      id: 'q01',
      kind: 'truth',
      label: 'TRUTH 01',
      tag: 'WHAT WE DID TOGETHER · ABOUT ANVI',
      questionHtml: 'What is the one thing you and <em>Anvi</em> did together in 2026 that you still catch yourself replaying in your head?',
      plainQuestion: 'What is the one thing you and Anvi did together in 2026 that you still catch yourself replaying in your head?',
      nudge: 'the moment that randomly makes you smile in the middle of an ordinary day…',
      placeholder: 'Write about what you and Anvi did together that stayed with you…'
    },
    {
      id: 'q02',
      kind: 'truth',
      label: 'TRUTH 02',
      tag: 'FAVOURITE MEMORY · ABOUT ANVI',
      questionHtml: 'Which favourite memory with <em>Anvi</em> from 2026 felt so good you wished you could pause time right there?',
      plainQuestion: 'Which favourite memory with Anvi from 2026 felt so good you wished you could pause time right there?',
      nudge: 'if 2026 only let you keep one polaroid in your pocket forever…',
      placeholder: 'Describe your absolute favourite memory with Anvi from this year…'
    },
    {
      id: 'q03',
      kind: 'truth',
      label: 'TRUTH 03',
      tag: 'OCTOBER 17 · ABOUT ANVI',
      questionHtml: 'When you finally held <em>Anvi</em> on October 17, what was the very first honest thought that crossed your mind?',
      plainQuestion: 'When you finally held Anvi on October 17, what was the very first honest thought that crossed your mind?',
      nudge: 'after all the waiting and all the calls — being right beside her…',
      placeholder: 'Tell Anvi what was really running through your head during that hug…'
    },
    {
      id: 'q04',
      kind: 'truth',
      label: 'TRUTH 04',
      tag: 'LATE-NIGHT UNIVERSE · ABOUT ANVI',
      questionHtml: 'What sleepy-call habit or tiny detail about <em>Anvi</em> do you secretly adore that she might not even realize you notice?',
      plainQuestion: 'What sleepy-call habit or tiny detail about Anvi do you secretly adore that she might not even realize you notice?',
      nudge: 'the 01:∞:00 details — her laugh, her expressions, the way she talks…',
      placeholder: 'Tell her the little detail about her that quietly melts you every time…'
    },
    {
      id: 'q05',
      kind: 'truth',
      label: 'TRUTH 05',
      tag: 'CERTIFIED CHAOS · ABOUT ANVI',
      questionHtml: 'Which chaotic, goofy, or “icon behaviour” moment of <em>Anvi’s</em> wins the 2026 award for making you laugh the hardest?',
      plainQuestion: 'Which chaotic, goofy, or "icon behaviour" moment of Anvi\'s wins the 2026 award for making you laugh the hardest?',
      nudge: 'exhibit A: her chaos is still your favourite genre…',
      placeholder: 'Name the funniest, most gloriously Anvi moment of 2026…'
    },
    {
      id: 'q06',
      kind: 'truth',
      label: 'TRUTH 06',
      tag: 'ORDINARY MAGIC · ABOUT ANVI',
      questionHtml: 'Tell <em>Anvi</em> about a specific day in 2026 when she made a heavy or ordinary day suddenly feel golden.',
      plainQuestion: 'Tell Anvi about a specific day in 2026 when she made a heavy or ordinary day suddenly feel golden.',
      nudge: 'when she felt like the softest place to land…',
      placeholder: 'Remind her of a moment she made everything feel lighter just by being there…'
    },
    {
      id: 'q07',
      kind: 'truth',
      label: 'TRUTH 07',
      tag: 'THE NEXT CHAPTER · ABOUT ANVI',
      questionHtml: 'What is one trip, detour, or quiet date with <em>Anvi</em> that you cannot wait to check off together in 2027?',
      plainQuestion: 'What is one trip, detour, or quiet date with Anvi that you cannot wait to check off together in 2027?',
      nudge: 'trips, detours & stories waiting on the other side of midnight…',
      placeholder: 'Describe a 2027 moment with Anvi you are already looking forward to…'
    },
    {
      id: 'q08',
      kind: 'dare',
      label: 'DARE 01',
      tag: 'MARRIAGE CONTRACT · CLAUSE 06',
      questionHtml: 'Dare: Draft one brand-new official clause for <em>The Marriage Contract</em> in 2027 — binding the second midnight strikes.',
      plainQuestion: 'Dare: Draft one brand-new official clause for The Marriage Contract in 2027 — binding the second midnight strikes.',
      nudge: 'hugs, forehead kisses, fries, and emergency cuddles are already covered — make it iconic…',
      placeholder: 'Clause 06: In 2027, we officially agree that…'
    },
    {
      id: 'q09',
      kind: 'dare',
      label: 'DARE 02',
      tag: 'UNFILTERED CONFESSION · ABOUT ANVI',
      questionHtml: 'Dare: Confess one moment in 2026 when <em>Anvi</em> left you completely speechless — and you tried to play it cool.',
      plainQuestion: 'Dare: Confess one moment in 2026 when Anvi left you completely speechless — and you tried to play it cool.',
      nudge: 'no acting tough allowed after 00:00:00 — admit it cleanly…',
      placeholder: 'Okay Anvi, here is the moment you had me completely floored…'
    },
    {
      id: 'q10',
      kind: 'dare',
      label: 'DARE 03',
      tag: 'MIDNIGHT PROMISE · FOR ANVI',
      questionHtml: 'Dare: Leave <em>Anvi</em> one sweet or chaotic 2027 dare (or promise) that she gets to cash in the very next time you’re together.',
      plainQuestion: 'Dare: Leave Anvi one sweet or chaotic 2027 dare (or promise) that she gets to cash in the very next time you\'re together.',
      nudge: 'she WILL screenshot this at 12:01 AM and hold you to it…',
      placeholder: 'Write your midnight dare or promise for Anvi in 2027…'
    }
  ];

  // Shown when ANVI is selected — every question is about VAIBHAV & their relationship
  const ANVI_PROMPTS = [
    {
      id: 'q01',
      kind: 'truth',
      label: 'TRUTH 01',
      tag: 'WHAT WE DID TOGETHER · ABOUT VAIBHAV',
      questionHtml: 'What is your favourite thing you and <em>Vaibhav</em> did together in 2026 that made the whole year feel unforgettable?',
      plainQuestion: 'What is your favourite thing you and Vaibhav did together in 2026 that made the whole year feel unforgettable?',
      nudge: 'the moment with him you would happily relive twice…',
      placeholder: 'Write about what you and Vaibhav did together that meant the most…'
    },
    {
      id: 'q02',
      kind: 'truth',
      label: 'TRUTH 02',
      tag: 'FAVOURITE MEMORY · ABOUT VAIBHAV',
      questionHtml: 'Which favourite memory with <em>Vaibhav</em> from 2026 is the very first one you’d frame in your heart forever?',
      plainQuestion: 'Which favourite memory with Vaibhav from 2026 is the very first one you\'d frame in your heart forever?',
      nudge: 'the scene that instantly feels like home whenever you think of it…',
      placeholder: 'Describe your favourite memory with Vaibhav from 2026…'
    },
    {
      id: 'q03',
      kind: 'truth',
      label: 'TRUTH 03',
      tag: 'OCTOBER 17 · ABOUT VAIBHAV',
      questionHtml: 'Think back to finally meeting <em>Vaibhav</em> on October 17 — what detail about him or that hug stayed with you the most?',
      plainQuestion: 'Think back to finally meeting Vaibhav on October 17 — what detail about him or that hug stayed with you the most?',
      nudge: 'the feeling of finally seeing him right in front of you instead of on a screen…',
      placeholder: 'Tell Vaibhav what stood out to you most on October 17…'
    },
    {
      id: 'q04',
      kind: 'truth',
      label: 'TRUTH 04',
      tag: 'LATE-NIGHT UNIVERSE · ABOUT VAIBHAV',
      questionHtml: 'What is your favourite thing <em>Vaibhav</em> does on your late-night video calls — even when he is busy teasing you?',
      plainQuestion: 'What is your favourite thing Vaibhav does on your late-night video calls — even when he is busy teasing you?',
      nudge: 'the little call habit that makes five minutes turn into the whole night…',
      placeholder: 'Tell him what you secretly love most about your calls with him…'
    },
    {
      id: 'q05',
      kind: 'truth',
      label: 'TRUTH 05',
      tag: 'EXHIBITS OF VAIBHAV · ABOUT VAIBHAV',
      questionHtml: 'What is <em>Vaibhav’s</em> funniest quirk, worst attempt at acting serious, or most chaotic moment from 2026?',
      plainQuestion: 'What is Vaibhav\'s funniest quirk, worst attempt at acting serious, or most chaotic moment from 2026?',
      nudge: 'certified Vaibhav evidence — caught in 4k…',
      placeholder: 'Expose Vaibhav\'s funniest or sweetest chaotic moment of 2026…'
    },
    {
      id: 'q06',
      kind: 'truth',
      label: 'TRUTH 06',
      tag: 'HIS SOFT SIDE · ABOUT VAIBHAV',
      questionHtml: 'What small thing did <em>Vaibhav</em> do for you in 2026 that made you feel the most loved and understood?',
      plainQuestion: 'What small thing did Vaibhav do for you in 2026 that made you feel the most loved and understood?',
      nudge: 'the quiet “still choosing you” moment he might not even know meant the world…',
      placeholder: 'Tell Vaibhav about the moment his care hit closest to your heart…'
    },
    {
      id: 'q07',
      kind: 'truth',
      label: 'TRUTH 07',
      tag: 'THE NEXT CHAPTER · ABOUT VAIBHAV',
      questionHtml: 'What is one adventure, date, or ordinary moment with <em>Vaibhav</em> you are already counting down to in 2027?',
      plainQuestion: 'What is one adventure, date, or ordinary moment with Vaibhav you are already counting down to in 2027?',
      nudge: 'more ordinary magic, trips, detours, and shared snacks ahead…',
      placeholder: 'Tell Vaibhav what you want to do together first in 2027…'
    },
    {
      id: 'q08',
      kind: 'dare',
      label: 'DARE 01',
      tag: 'MARRIAGE CONTRACT · CLAUSE 06',
      questionHtml: 'Dare: Add one strictly binding clause for <em>Vaibhav</em> to The Marriage Contract for 2027 (fries, hugs & teasing rules are fair game).',
      plainQuestion: 'Dare: Add one strictly binding clause for Vaibhav to The Marriage Contract for 2027 (fries, hugs & teasing rules are fair game).',
      nudge: 'official document · est. forever · no loopholes permitted…',
      placeholder: 'Clause 06: Vaibhav is officially obligated in 2027 to…'
    },
    {
      id: 'q09',
      kind: 'dare',
      label: 'DARE 02',
      tag: 'HONEST CONFESSION · ABOUT VAIBHAV',
      questionHtml: 'Dare: Confess one moment in 2026 when <em>Vaibhav</em> made your heart do a full flip and you never told him how big a deal it was.',
      plainQuestion: 'Dare: Confess one moment in 2026 when Vaibhav made your heart do a full flip and you never told him how big a deal it was.',
      nudge: 'the seal breaks at midnight — let him hear the unfiltered truth…',
      placeholder: 'Okay Vaibhav, here is the moment you completely melted me…'
    },
    {
      id: 'q10',
      kind: 'dare',
      label: 'DARE 03',
      tag: 'MIDNIGHT DARE · FOR VAIBHAV',
      questionHtml: 'Dare: Write one sweet or playfully chaotic 2027 dare for <em>Vaibhav</em> that he officially has to complete after midnight.',
      plainQuestion: 'Dare: Write one sweet or playfully chaotic 2027 dare for Vaibhav that he officially has to complete after midnight.',
      nudge: 'make it romantic, hilarious, or both — he cannot say no on New Year’s…',
      placeholder: 'Write Vaibhav\'s official 2027 New Year dare…'
    }
  ];

  // 2026 Year-in-Review Timeline
  const TIMELINE_2026 = [
    {
      num: '01',
      date: 'EARLY 2026',
      title: 'One hello, and a hundred more.',
      body: 'Somewhere between a first conversation and the next hundred, checking in with each other quietly became the favourite part of every single day.'
    },
    {
      num: '02',
      date: 'JULY 2026',
      title: 'Our late-night little universe.',
      body: 'Sleepy faces, mirror selfies, and five-minute Snapchat and Instagram calls that somehow stretched straight past midnight without either of us hanging up.'
    },
    {
      num: '03',
      date: '01.08.2026',
      title: 'Girlfriend’s Day · The Anvilicious Archive 01.',
      body: 'A whole little world built from inside jokes, seven reasons, a Marriage Contract about shared fries and forehead kisses, and an unreasonable amount of love.'
    },
    {
      num: '04',
      date: '17.10.2026',
      title: 'The Day We Finally Met.',
      body: 'After all the waiting and every late-night call, finally holding each other under evening lights felt like a piece of forever had officially begun.'
    },
    {
      num: '05',
      date: '31.12.2026',
      title: 'Two wax-sealed envelopes & midnight.',
      body: 'Closing 2026 with ten truths, dares, and confessions — sealed safely until the clock turns 00:00:00 and carries us straight into 2027.'
    }
  ];

  // Curated Scrapbook Collage (6 highlight memories pinned with washi tape)
  const SCRAPBOOK_2026 = [
    {
      src: REF_BASE + 'us-meeting/photo09.jpg',
      caption: 'the hug we waited all year for',
      date: 'Oct 17, 2026',
      rot: '-4deg'
    },
    {
      src: REF_BASE + 'us-meeting/photo02.jpg',
      caption: 'finally in the same frame ♥',
      date: 'Oct 17, 2026',
      rot: '3deg'
    },
    {
      src: REF_BASE + 's1-Snapchat-1580036171.jpg',
      caption: 'ordinary days turned golden',
      date: '2026',
      rot: '-2.5deg'
    },
    {
      src: REF_BASE + 'us-meeting/photo12.jpg',
      caption: 'still not over this night',
      date: 'Oct 17, 2026',
      rot: '4deg'
    },
    {
      src: REF_BASE + 's1-Snapchat-1034728271.jpg',
      caption: 'certified cutie behaviour',
      date: '2026',
      rot: '-3.5deg'
    },
    {
      src: REF_BASE + 'us-meeting/photo08.jpg',
      caption: 'under the evening lights',
      date: 'Oct 17, 2026',
      rot: '2.5deg'
    }
  ];

  // Curated Polaroid Memory Wall (filterable by category)
  const MEMORIES_2026 = [
    {
      id: 'm01',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo09.jpg',
      caption: 'holding on and never letting go',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav and Anvi holding each other close'
    },
    {
      id: 'm02',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo02.jpg',
      caption: 'our very first real-life selfie',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav and Anvi taking a selfie together'
    },
    {
      id: 'm03',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo03.jpg',
      caption: 'smiling like the whole world paused',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav and Anvi smiling together for a selfie'
    },
    {
      id: 'm04',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo06.jpg',
      caption: 'a piece of forever, right there',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav and Anvi embracing outdoors at night'
    },
    {
      id: 'm05',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo08.jpg',
      caption: 'evening lights & warmest hugs',
      date: 'Oct 17, 2026',
      alt: 'Anvi hugging Vaibhav under the evening lights'
    },
    {
      id: 'm06',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo12.jpg',
      caption: 'peak movie-ending energy',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav carrying Anvi outdoors at night'
    },
    {
      id: 'm07',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo01.jpg',
      caption: 'festive evening glow · Anvi',
      date: 'Oct 17, 2026',
      alt: 'Anvi seated outdoors in her festive outfit'
    },
    {
      id: 'm08',
      category: 'meeting',
      badge: 'OCT 17',
      src: REF_BASE + 'us-meeting/photo04.jpg',
      caption: 'festive evening glow · Vaibhav',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav standing outdoors in his festive outfit'
    },
    {
      id: 'm09',
      category: 'chaos',
      badge: 'CHAOS',
      src: REF_BASE + 's1-Snapchat-1110425933.jpg',
      caption: 'icon behaviour, no notes',
      date: '2026',
      alt: 'Candid chaotic moment from 2026'
    },
    {
      id: 'm10',
      category: 'chaos',
      badge: 'CHAOS',
      src: REF_BASE + 's1-Snapchat-2027759822.jpg',
      caption: 'certified cutie caught in 4k',
      date: '2026',
      alt: 'Playful candid snapshot from 2026'
    },
    {
      id: 'm11',
      category: 'chaos',
      badge: 'CHAOS',
      src: REF_BASE + 's2-Snapchat-438099022.jpg',
      caption: 'your chaos is my favourite genre',
      date: '2026',
      alt: 'Goofy candid moment from 2026'
    },
    {
      id: 'm12',
      category: 'portraits',
      badge: 'GOLDEN',
      src: REF_BASE + 's1-Snapchat-1580036171.jpg',
      caption: 'the good kind of pretty',
      date: 'Aug 2026',
      alt: 'Anvi smiling in a black dress'
    },
    {
      id: 'm13',
      category: 'portraits',
      badge: 'GOLDEN',
      src: REF_BASE + 's1-Snapchat-413888084.jpg',
      caption: 'mirror selfie hall of fame',
      date: 'Aug 2026',
      alt: 'Anvi taking a mirror selfie'
    },
    {
      id: 'm14',
      category: 'portraits',
      badge: 'GOLDEN',
      src: REF_BASE + 'us-meeting/photo11.jpg',
      caption: 'the quiet moments in between',
      date: 'Oct 17, 2026',
      alt: 'Vaibhav and Anvi sharing a candid moment'
    }
  ];

  // Late-Night Video Call Rewind Frames
  const CALL_SNAPSHOTS_2026 = [
    { src: REF_BASE + 's2-Screenshot_20260708_235939_Snapchat.jpg', caption: '23:59 — “just five more minutes”' },
    { src: REF_BASE + 's2-Screenshot_20260709_000215_Snapchat.jpg', caption: '00:02 — obviously still on call' },
    { src: REF_BASE + 's2-Screenshot_20260713_232450_Instagram.jpg', caption: 'late-night stories & endless laughs' },
    { src: REF_BASE + 's2-Screenshot_20260715_165309_Snapchat.jpg', caption: 'afternoon check-in turned favourite hour' },
    { src: REF_BASE + 's2-Screenshot_20260721_174223_Instagram.jpg', caption: 'caught smiling at the screen again' },
    { src: REF_BASE + 's2-Screenshot_20260725_192220_Snapchat.jpg', caption: 'our own little time zone' },
    { src: REF_BASE + 's2-Screenshot_20260725_235720_Snapchat.jpg', caption: 'almost midnight, still wide awake for you' },
    { src: REF_BASE + 's2-Screenshot_20260729_205023_Snapchat.jpg', caption: 'every call leading straight to October 17' }
  ];

  // Seven Things 2026 Gave Us (tilted .reason-stack cards)
  const HIGHLIGHTS_2026 = [
    'five-minute calls that quietly became the whole night',
    'the anvilicious archive 01 — and our official marriage contract',
    'october 17: turning distance into the warmest hug',
    'certified chaos, goofy faces, and laughs with their own gravity',
    'learning how to show up softer, braver, and kinder',
    'shared fries, forehead kisses, and emergency cuddle priority',
    'stepping into 2027 still choosing each other every day'
  ];

  global.ARCHIVE_DATA = {
    PAIR_TOPICS,
    PROMPTS: {
      vaibhav: VAIBHAV_PROMPTS,
      anvi: ANVI_PROMPTS
    },
    TIMELINE_2026,
    SCRAPBOOK_2026,
    MEMORIES_2026,
    CALL_SNAPSHOTS_2026,
    HIGHLIGHTS_2026
  };
})(window);
