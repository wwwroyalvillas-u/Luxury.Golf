/* =====================================================================
   LUXURY.GOLF - ALL EDITABLE CONTENT LIVES HERE
   Add a property: copy one { ... } block, give it a new id, save.
   Prices of bungalows are calculated from `rates`; never type them in.
   ===================================================================== */
window.LG = {
  contact: {
    phone: '9911967463',
    email: 'Luxury.Golf@gmail.com'
  },

  /* The full-screen drone film. Scenes play in this order and loop.
     `from`/`to` are seconds within the clip, `speed` 1 = normal.
     `video` holds one file for large screens, one for phones and one for slow
     connections. To use your own drone footage, put the file in a `media`
     folder and write for example 'media/estate.mp4' in all three. */
  film: [
    {
      tab: 'Golf course', caption: 'It begins on the fairway',
      text: 'Low sun, long shadows and a green waiting at the end of the walk. This is the view we look for first, because everything else about a golf home follows from the course in front of it.',
      link: ['See our recommended estate', '#recommended'],
      poster: 'https://images.pexels.com/videos/10755051/pexels-photo-10755051.jpeg',
      video: ['https://videos.pexels.com/video-files/10755051/10755051-hd_1920_1080_30fps.mp4', 'https://videos.pexels.com/video-files/10755051/10755051-hd_1280_720_30fps.mp4', 'https://videos.pexels.com/video-files/10755051/10755051-sd_960_540_30fps.mp4'],
      from: 0, to: 10, speed: 1
    },
    {
      tab: 'Bungalow', caption: 'A bungalow that stands alone',
      text: 'Lawn on every side and no shared walls. Five to eight rooms, a swimming pool a few steps from the door, and enough garden for the whole family to be outside together.',
      link: ['See bungalows and prices', '#bungalows'],
      poster: 'https://images.pexels.com/videos/19119221/pexels-photo-19119221.jpeg',
      video: ['https://videos.pexels.com/video-files/19119221/19119221-hd_1920_1080_50fps.mp4', 'https://videos.pexels.com/video-files/19119221/19119221-hd_1280_720_50fps.mp4', 'https://videos.pexels.com/video-files/19119221/19119221-sd_960_540_25fps.mp4'],
      from: 0, to: 10, speed: 1
    },
    {
      tab: 'Stud farm', caption: 'The morning ride',
      text: 'A good horse, open air and nobody in a hurry. The stud farm lies within the same campus, so children can learn to ride close to home and a morning in the saddle needs no planning.',
      link: ['See what is on campus', '#recommended'],
      poster: 'https://images.pexels.com/videos/31264429/horse-lake-stroll-31264429.jpeg',
      video: ['https://videos.pexels.com/video-files/31264429/13351896_1920_1080_30fps.mp4', 'https://videos.pexels.com/video-files/31264429/13351894_1280_720_30fps.mp4', 'https://videos.pexels.com/video-files/31264429/13351892_960_540_30fps.mp4'],
      look: 'ride', /* framing in site.css that keeps the rider clear of the text box; delete if you change this clip */
      from: 0, to: 13, speed: 1.2
    },
    {
      tab: 'Club house', caption: 'Exclusive club house',
      text: 'Clean modern lines, walls of glass and a long pool beside the lawn. The club house is where the whole campus meets after the last hole, and membership is part of every bungalow price.',
      link: ['Ask about club membership', '#contact'], ask: 'I would like to know more about the club house and membership.',
      poster: 'https://images.pexels.com/videos/39576513/architecture-beach-exterior-home-39576513.jpeg',
      video: ['https://videos.pexels.com/video-files/39576513/16868106_1920_1080_30fps.mp4', 'https://videos.pexels.com/video-files/39576513/16868103_1280_720_30fps.mp4', 'https://videos.pexels.com/video-files/39576513/16868099_960_540_30fps.mp4'],
      look: 'club', /* framing in site.css for this clip; delete if you change it */
      from: 1.8, to: 7.1, speed: 0.6
    }
  ],

  /* Discount. Put your real figure in `percent` (for example 5).
     Every price then shows the old price struck out and the new one.
     While it is null, properties show `label` and no invented number. */
  offer: { percent: null, label: 'Best offer in the market' },

  /* RERA registration numbers, shown in the footer once filled in. */
  rera: { estate: '', sector150: '' },

  /* Bungalow pricing, in rupees */
  rates: { perSqYd: 40000, extraPerSqYd: 2500, clubMembership: 500000, payNow: 30 },

  bungalowSizes: [
    { sqyd: 770, label: '770 sq yd' },
    { sqyd: 1500, label: '1,500 sq yd' },
    { sqyd: 2000, label: '2,000 sq yd' },
    { sqyd: 4840, label: 'One acre', note: '4,840 sq yd' }
  ],

  /* Images: 'u:' = Unsplash photo id, 'p:' = Pexels photo id,
     or a path to your own file such as 'images/plot-12.jpg'. */
  properties: [
    { id: 'bungalow-770-a', type: 'bungalow', sqyd: 770, rooms: 5, name: 'Bungalow 770 A', image: 'u:1600596542815-ffad4c1539a9', text: 'Five rooms stacked in clean white volumes, with a terrace above the pool.' },
    { id: 'bungalow-770-b', type: 'bungalow', sqyd: 770, rooms: 5, name: 'Bungalow 770 B', image: 'u:1602343168117-bb8ffe3e2e9f', text: 'A symmetrical front, broad steps and a full-width swimming pool.' },
    { id: 'bungalow-770-c', type: 'bungalow', sqyd: 770, rooms: 6, name: 'Bungalow 770 C', image: 'u:1706164971302-e30c0640cc3b', text: 'Six rooms wrapped around a lawn and pool court that glows after dark.' },
    { id: 'bungalow-1500-a', type: 'bungalow', sqyd: 1500, rooms: 6, name: 'Bungalow 1500 A', image: 'u:1613490493576-7fde63acd811', text: 'Timber-lined verandahs on both floors, looking straight down the pool.' },
    { id: 'bungalow-1500-b', type: 'bungalow', sqyd: 1500, rooms: 6, name: 'Bungalow 1500 B', image: 'u:1613977257365-aaae5a9817ff', text: 'Indoor and outdoor living rooms that open into one another at the water.' },
    { id: 'bungalow-1500-c', type: 'bungalow', sqyd: 1500, rooms: 7, name: 'Bungalow 1500 C', image: 'u:1783125127199-860da9744dcc', text: 'Seven rooms under one long roof, with deep shade and a private lawn.' },
    { id: 'bungalow-2000-a', type: 'bungalow', sqyd: 2000, rooms: 7, name: 'Bungalow 2000 A', image: 'u:1670589953903-b4e2f17a70a9', text: 'Long planted balconies above a pool terrace made for large gatherings.' },
    { id: 'bungalow-2000-b', type: 'bungalow', sqyd: 2000, rooms: 7, name: 'Bungalow 2000 B', image: 'p:7031595', text: 'A formal garden approach to a stone and timber front, seven rooms within.' },
    { id: 'bungalow-acre-a', type: 'bungalow', sqyd: 4840, rooms: 8, name: 'One Acre A', image: 'p:7031602', text: 'Eight rooms set well back behind an acre of level lawn, with a pool.' },
    { id: 'bungalow-acre-b', type: 'bungalow', sqyd: 4840, rooms: 8, name: 'One Acre B', image: 'u:1505843513577-22bb7d21e455', featured: true, text: 'A grand classical house with eight rooms, a pool and a true front lawn.' },

    { id: 'villa-raw-a', type: 'villa', sqyd: 220, rooms: 6, name: 'Golf Villa A', finish: 'Raw villa', price: 100000000, image: 'u:1680874261352-ed1ee3d1cf01', text: 'A raw shell with six rooms, ready for your own architect and interiors.' },
    { id: 'villa-raw-b', type: 'villa', sqyd: 220, rooms: 6, name: 'Golf Villa B', finish: 'Raw villa', price: 100000000, image: 'p:7061662', text: 'Six rooms with a glazed garden side. Finish it exactly as you wish.' },
    { id: 'villa-corner', type: 'villa', sqyd: 220, rooms: 6, name: 'Corner Villa', finish: 'Fully furnished, corner', price: 120000000, image: 'u:1706808849780-7a04fbac83ef', featured: true, text: 'The corner position, fully furnished. Six rooms, ready to move your family into.' },

    { id: 'apartment-3bhk', type: 'apartment', bhk: 3, name: '3 BHK Golf Apartment', finish: 'Golf course facing', price: 24000000, image: 'u:1551361415-69c87624334f', text: 'Three bedrooms and a balcony that faces the golf course.' },
    { id: 'apartment-4bhk', type: 'apartment', bhk: 4, name: '4 BHK Golf Apartment', finish: 'Golf course facing', price: 32000000, image: 'u:1624204386084-dd8c05e32226', featured: true, text: 'Four bedrooms with the golf course in front of you, morning and evening.' }
  ],

  /* Extra pictures in the detail view, by property type */
  gallery: {
    bungalow: ['u:1613545325278-f24b0cae1224', 'u:1616594039964-ae9021a400a0', 'u:1717167398870-510c1c99cafe'],
    villa: ['u:1600210491892-03d54c0aaf87', 'u:1616594039964-ae9021a400a0', 'u:1758190153295-710199944b73'],
    apartment: ['u:1618221195710-dd6b41faaea6', 'u:1560185893-a55cbc8c57e8', 'u:1758190153295-710199944b73']
  },

  /* SAMPLE FIGURES. Replace with your real numbers, then delete
     `sample: true` to show it. Sample entries stay hidden on the website. */
  stats: [
    { value: 250, suffix: '+', label: 'Listings done', sample: true },
    { value: 1200, suffix: '+', label: 'Daily visits', sample: true },
    { value: 90, suffix: '+', label: 'Properties sold', sample: true }
  ],

  /* SAMPLE TESTIMONIALS. Replace with real words from real clients (with
     their permission), then delete `sample: true` to show them. Sample
     entries stay hidden on the website. */
  testimonials: [
    { quote: 'We saw three sizes in one morning and had the full price, charges included, before lunch.', name: 'Client name', detail: 'Golf bungalow buyer', sample: true },
    { quote: 'The payment plan was explained clearly and nothing was added to it afterwards.', name: 'Client name', detail: 'Golf bungalow buyer', sample: true },
    { quote: 'We wanted a corner villa we could move into directly. That is what we were shown.', name: 'Client name', detail: 'Golf villa buyer', sample: true },
    { quote: 'Our balcony looks over the course. The children noticed the birds before the pool.', name: 'Client name', detail: 'Golf apartment buyer', sample: true },
    { quote: 'One person answered every call from the first visit to the paperwork.', name: 'Client name', detail: 'Golf apartment buyer', sample: true }
  ]
};
