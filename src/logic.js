const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const fkey=(t,y)=>norm(t)+'|'+y;
const list=a=>new Set(a.map(([t,y])=>fkey(t,y)));
const L=(...a)=>list(a);
const MARVEL=L(['Howard the Duck',1986],['Blade',1998],['Blade II',2002],['Daredevil',2003],['X2',2003],['X2: X-Men United',2003],['Hulk',2003],['Blade: Trinity',2004],['The Punisher',2004],['Elektra',2005],['Ghost Rider',2007],['The Incredible Hulk',2008],['Punisher: War Zone',2008],['Ghost Rider: Spirit of Vengeance',2011],['Big Hero 6',2014],['Logan',2017],['Dark Phoenix',2019],['Captain Marvel',2019],['The New Mutants',2020],['Black Widow',2021],['Eternals',2021],['Shang-Chi and the Legend of the Ten Rings',2021],['Morbius',2022],['The Marvels',2023],['Madame Web',2024],['Kraven the Hunter',2024],['Thunderbolts*',2025],['Blade',2027]);
const SW=L(['The Empire Strikes Back',1980],['Return of the Jedi',1983],['Rogue One',2016],['Solo',2018],['The Mandalorian & Grogu',2026]);
const GROUPS=[
  {kind:'d',name:'Taylor Sheridan, writer',feat:1,set:L(['Sicario',2015],['Hell or High Water',2016],['Wind River',2017],['Sicario: Day of the Soldado',2018],['Those Who Wish Me Dead',2021],['Without Remorse',2021])},
  {kind:'d',name:'Denis Villeneuve',feat:1,set:L(['August 32nd on Earth',1998],['Maelström',2000],['Polytechnique',2009],['Incendies',2010],['Prisoners',2013],['Enemy',2013],['Sicario',2015],['Arrival',2016],['Blade Runner 2049',2017],['Dune',2021],['Dune: Part Two',2024])},
  {kind:'d',name:'Christopher Nolan',feat:1,set:L(['Following',1998],['Memento',2000],['Insomnia',2002],['Batman Begins',2005],['The Prestige',2006],['The Dark Knight',2008],['Inception',2010],['The Dark Knight Rises',2012],['Interstellar',2014],['Dunkirk',2017],['Tenet',2020],['Oppenheimer',2023],['The Odyssey',2026])},
  {kind:'d',name:'Wes Anderson',set:L(['Bottle Rocket',1996],['Rushmore',1998],['The Royal Tenenbaums',2001],['The Life Aquatic with Steve Zissou',2004],['The Darjeeling Limited',2007],['Fantastic Mr. Fox',2009],['Moonrise Kingdom',2012],['The Grand Budapest Hotel',2014],['Isle of Dogs',2018],['The French Dispatch of the Liberty, Kansas Evening Sun',2021],['Asteroid City',2023],['The Wonderful Story of Henry Sugar',2023],['The Phoenician Scheme',2025])},
  {kind:'d',name:'Anthony & Joe Russo',feat:1,set:L(['Welcome to Collinwood',2002],['You, Me and Dupree',2006],['Captain America: The Winter Soldier',2014],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Cherry',2021],['The Gray Man',2022],['The Electric State',2025],['Avengers: Doomsday',2026],['Avengers: Secret Wars',2027])},
  {kind:'d',name:'Matt Reeves',set:L(['Cloverfield',2008],['Let Me In',2010],['Dawn of the Planet of the Apes',2014],['War for the Planet of the Apes',2017],['The Batman',2022],['The Batman Part II',2027])},
  {kind:'d',name:'Phil Lord & Chris Miller, directed or wrote',feat:1,set:L(['Cloudy with a Chance of Meatballs',2009],['21 Jump Street',2012],['22 Jump Street',2014],['The Lego Movie',2014],['Spider-Man: Into the Spider-Verse',2018],['The Lego Movie 2: The Second Part',2019],['Spider-Man: Across the Spider-Verse',2023],['Project Hail Mary',2026],['Spider-Man: Beyond the Spider-Verse',2027])},
  {kind:'d',name:'Brad Bird',set:L(['The Iron Giant',1999],['The Incredibles',2004],['Ratatouille',2007],['Mission: Impossible – Ghost Protocol',2011],['Tomorrowland',2015],['Incredibles 2',2018])},
  {kind:'d',name:'Stanley Kubrick',set:L(['Paths of Glory',1957],['Spartacus',1960],['Lolita',1962],['Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb',1964],['2001: A Space Odyssey',1968],['A Clockwork Orange',1971],['Barry Lyndon',1975],['The Shining',1980],['Full Metal Jacket',1987],['Eyes Wide Shut',1999])},
  {kind:'d',name:'Rian Johnson',set:L(['Brick',2005],['The Brothers Bloom',2008],['Looper',2012],['Star Wars: The Last Jedi',2017],['Knives Out',2019],['Glass Onion',2022],['Glass Onion: A Knives Out Mystery',2022],['Wake Up Dead Man',2025],['Wake Up Dead Man: A Knives Out Mystery',2025])},
  {kind:'d',name:'Steven Spielberg',feat:1,set:L(['Duel',1971],['Jaws',1975],['Close Encounters of the Third Kind',1977],['Raiders of the Lost Ark',1981],['E.T. the Extra-Terrestrial',1982],['Indiana Jones and the Temple of Doom',1984],['Indiana Jones and the Last Crusade',1989],['Hook',1991],['Jurassic Park',1993],["Schindler's List",1993],['The Lost World: Jurassic Park',1997],['Saving Private Ryan',1998],['A.I. Artificial Intelligence',2001],['Minority Report',2002],['Catch Me If You Can',2002],['The Terminal',2004],['War of the Worlds',2005],['Munich',2005],['Lincoln',2012],['Bridge of Spies',2015],['Ready Player One',2018],['West Side Story',2021],['The Fabelmans',2022],['Disclosure Day',2026])},
  {kind:'d',name:'David Fincher',set:L(['Alien 3',1992],['Se7en',1995],['The Game',1997],['Fight Club',1999],['Panic Room',2002],['Zodiac',2007],['The Curious Case of Benjamin Button',2008],['The Social Network',2010],['The Girl with the Dragon Tattoo',2011],['Gone Girl',2014],['Mank',2020],['The Killer',2023])},
  {kind:'d',name:'James Gunn',set:L(['Slither',2006],['Super',2010],['Guardians of the Galaxy',2014],['Guardians of the Galaxy Vol. 2',2017],['The Suicide Squad',2021],['The Guardians of the Galaxy Holiday Special',2022],['Guardians of the Galaxy Vol. 3',2023],['Superman',2025])},
  {kind:'d',name:'Kathryn Bigelow',set:L(['Near Dark',1987],['Point Break',1991],['Strange Days',1995],['K-19: The Widowmaker',2002],['The Hurt Locker',2008],['Zero Dark Thirty',2012],['Detroit',2017],['A House of Dynamite',2025])},
  {kind:'d',name:'Sam Raimi',set:L(['The Evil Dead',1981],['Evil Dead II',1987],['Darkman',1990],['Army of Darkness',1992],['A Simple Plan',1998],['Spider-Man',2002],['Spider-Man 2',2004],['Spider-Man 3',2007],['Drag Me to Hell',2009],['Oz the Great and Powerful',2013],['Doctor Strange in the Multiverse of Madness',2022],['Send Help',2026])},
  {kind:'d',name:'J.J. Abrams',set:L(['Mission: Impossible III',2006],['Star Trek',2009],['Super 8',2011],['Star Trek Into Darkness',2013],['Star Wars: The Force Awakens',2015],['Star Wars: The Rise of Skywalker',2019])},
  {kind:'d',name:'George Clooney, director',set:L(['Confessions of a Dangerous Mind',2002],['Good Night, and Good Luck.',2005],['Leatherheads',2008],['The Ides of March',2011],['The Monuments Men',2014],['Suburbicon',2017],['The Midnight Sky',2020],['The Tender Bar',2021],['The Boys in the Boat',2023])},
  {kind:'d',name:'Adam McKay',set:L(['Anchorman: The Legend of Ron Burgundy',2004],['Talladega Nights: The Ballad of Ricky Bobby',2006],['Step Brothers',2008],['The Other Guys',2010],['Anchorman 2: The Legend Continues',2013],['The Big Short',2015],['Vice',2018],["Don't Look Up",2021])},
  {kind:'d',name:'Zack Snyder',feat:1,set:L(['Dawn of the Dead',2004],['300',2006],['Watchmen',2009],["Legend of the Guardians: The Owls of Ga'Hoole",2010],['Sucker Punch',2011],['Man of Steel',2013],['Batman v Superman: Dawn of Justice',2016],['Justice League',2017],["Zack Snyder's Justice League",2021],['Army of the Dead',2021],['Rebel Moon – Part One: A Child of Fire',2023],['Rebel Moon – Part Two: The Scargiver',2024])},
  {kind:'d',name:'Luc Besson',set:L(['Nikita',1990],['Léon: The Professional',1994],['The Fifth Element',1997],['The Messenger: The Story of Joan of Arc',1999],['Lucy',2014],['Valerian and the City of a Thousand Planets',2017],['Anna',2019],['DogMan',2023])},
  {kind:'a',name:'Josh Brolin',set:L(['Dune',2021],['Dune: Part Two',2024],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['No Country for Old Men',2007],['Sicario',2015],['Sicario: Day of the Soldado',2018],['Deadpool 2',2018],['Milk',2008],['Weapons',2025])},
  {kind:'a',name:'Michael Caine',set:L(['Interstellar',2014],['The Prestige',2006],['Children of Men',2006],['Tenet',2020],['Batman Begins',2005],['The Dark Knight',2008],['Inception',2010],['The Dark Knight Rises',2012],['Dunkirk',2017])},
  {kind:'a',name:'Jeremy Renner',set:L(['The Avengers',2012],['Captain America: Civil War',2016],['Avengers: Endgame',2019],['Arrival',2016],['The Hurt Locker',2008],['Wind River',2017],['Avengers: Age of Ultron',2015],['Mission: Impossible – Ghost Protocol',2011],['The Town',2010])},
  {kind:'a',name:'Javier Bardem',set:L(['No Country for Old Men',2007],['Dune',2021],['Dune: Part Two',2024],['Skyfall',2012],['F1',2025],['Being the Ricardos',2021])},
  {kind:'a',name:'Mark Ruffalo',set:L(['The Avengers',2012],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Zodiac',2007],['Avengers: Age of Ultron',2015],['Thor: Ragnarok',2017],['Spotlight',2015],['Poor Things',2023],['Mickey 17',2025])},
  {kind:'a',name:'Don Cheadle',set:L(['Iron Man 2',2010],['Iron Man 3',2013],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],["Ocean's Eleven",2001],['Hotel Rwanda',2004])},
  {kind:'a',name:'Rebecca Ferguson',set:L(['Dune',2021],['Dune: Part Two',2024],['Mission: Impossible – Fallout',2018],['Mission: Impossible – Dead Reckoning',2023],['Mission: Impossible – Rogue Nation',2015],['The Greatest Showman',2017],['A House of Dynamite',2025])},
  {kind:'a',name:'Tom Holland',set:L(['Captain America: Civil War',2016],['Spider-Man: Homecoming',2017],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Spider-Man: Far From Home',2019],['Spider-Man: No Way Home',2021],['Spider-Man: Brand New Day',2026],['The Odyssey',2026],['Onward',2020],['Uncharted',2022])},
  {kind:'a',name:'Dave Bautista',set:L(['Guardians of the Galaxy',2014],['Guardians of the Galaxy Vol. 2',2017],['Guardians of the Galaxy Vol. 3',2023],['The Guardians of the Galaxy Holiday Special',2022],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Dune',2021],['Dune: Part Two',2024],['Blade Runner 2049',2017],['Glass Onion',2022],['Knock at the Cabin',2023],['Army of the Dead',2021])},
  {kind:'a',name:'Zendaya',set:L(['Dune',2021],['Dune: Part Two',2024],['Spider-Man: Homecoming',2017],['Spider-Man: Far From Home',2019],['Spider-Man: No Way Home',2021],['Spider-Man: Brand New Day',2026],['The Odyssey',2026],['Challengers',2024],['The Greatest Showman',2017])},
  {kind:'a',name:'Sebastian Stan',set:L(['Captain America: The First Avenger',2011],['Captain America: The Winter Soldier',2014],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['The Martian',2015],['Thunderbolts*',2025],['The Apprentice',2024],['A Different Man',2024])},
  {kind:'a',name:'Andy Serkis',set:L(['Rise of the Planet of the Apes',2011],['Dawn of the Planet of the Apes',2014],['War for the Planet of the Apes',2017],['The Batman',2022],['Black Panther',2018],['Star Wars: The Force Awakens',2015],['Star Wars: The Last Jedi',2017])},
  {kind:'a',name:'Ryan Gosling',feat:1,set:L(['Blade Runner 2049',2017],['La La Land',2016],['First Man',2018],['The Gray Man',2022],['Crazy, Stupid, Love.',2011],['The Nice Guys',2016],['The Fall Guy',2024],['Barbie',2023],['The Ides of March',2011],['Project Hail Mary',2026],['Drive',2011],['The Big Short',2015],['Blue Valentine',2010],['Half Nelson',2006])},
  {kind:'a',name:'Robert Downey Jr.',set:L(['Iron Man',2008],['Iron Man 2',2010],['The Avengers',2012],['Iron Man 3',2013],['Captain America: Civil War',2016],['Spider-Man: Homecoming',2017],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Oppenheimer',2023],['Zodiac',2007],['Tropic Thunder',2008],['Avengers: Age of Ultron',2015],['Sherlock Holmes',2009])},
  {kind:'a',name:'Scarlett Johansson',set:L(['The Avengers',2012],['Iron Man 2',2010],['Captain America: The Winter Soldier',2014],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Jojo Rabbit',2019],['The Prestige',2006],['Lucy',2014],['Asteroid City',2023],['Isle of Dogs',2018],['Fly Me to the Moon',2024],['Her',2013],['Black Widow',2021],['Jurassic World Rebirth',2025],['Lost in Translation',2003])},
  {kind:'a',name:'Chris Evans',set:L(['The Avengers',2012],['Captain America: The First Avenger',2011],['Captain America: The Winter Soldier',2014],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Snowpiercer',2013],['Knives Out',2019],['The Gray Man',2022],['Lightyear',2022],['Ghosted',2023],['Fantastic Four',2005],['Materialists',2025])},
  {kind:'a',name:'Chris Pratt',set:L(['Guardians of the Galaxy',2014],['Guardians of the Galaxy Vol. 2',2017],['Guardians of the Galaxy Vol. 3',2023],['The Guardians of the Galaxy Holiday Special',2022],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['The Lego Movie',2014],['The Lego Movie 2: The Second Part',2019],['Passengers',2016],['The Super Mario Bros. Movie',2023],['Jurassic World',2015],['Moneyball',2011],['Zero Dark Thirty',2012])},
  {kind:'a',name:'Zoe Saldaña',set:L(['Guardians of the Galaxy',2014],['Guardians of the Galaxy Vol. 2',2017],['Guardians of the Galaxy Vol. 3',2023],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['Avatar',2009],['Star Trek',2009],['Star Trek Into Darkness',2013],['Avatar: The Way of Water',2022],['Emilia Pérez',2024])},
  {kind:'a',name:'Hugh Jackman',set:L(['X-Men',2000],['X2',2003],['X-Men: Days of Future Past',2014],['The Wolverine',2013],['Logan',2017],['Deadpool & Wolverine',2024],['The Prestige',2006],['Les Misérables',2012],['Chappie',2015],['Prisoners',2013],['The Greatest Showman',2017],['X-Men Origins: Wolverine',2009])},
  {kind:'a',name:'Tom Cruise',set:L(['Top Gun: Maverick',2022],['Edge of Tomorrow',2014],['Mission: Impossible – Fallout',2018],['Mission: Impossible – Dead Reckoning',2023],['Mission: Impossible – The Final Reckoning',2025],['Minority Report',2002],['A Few Good Men',1992],['Valkyrie',2008],['Tropic Thunder',2008],['Top Gun',1986],['Collateral',2004],['Jerry Maguire',1996])},
  {kind:'a',name:'Harrison Ford',set:L(['Star Wars',1977],['The Empire Strikes Back',1980],['Return of the Jedi',1983],['Indiana Jones and the Temple of Doom',1984],['Blade Runner',1982],['Blade Runner 2049',2017],['The Fugitive',1993],['Witness',1985],['Captain America: Brave New World',2025],['Raiders of the Lost Ark',1981],['Indiana Jones and the Last Crusade',1989],['Air Force One',1997],['Star Wars: The Force Awakens',2015])},
  {kind:'a',name:'Brad Pitt',set:L(['Inglourious Basterds',2009],['Bullet Train',2022],['Moneyball',2011],['Twelve Monkeys',1995],['Se7en',1995],['The Big Short',2015],['Megamind',2010],['Burn After Reading',2008],['Fight Club',1999],['F1',2025],['Once Upon a Time in Hollywood',2019],['Babylon',2022])},
  {kind:'a',name:'Michael Keaton',set:L(['Batman',1989],['Batman Returns',1992],['Spider-Man: Homecoming',2017],['The Flash',2023],['Birdman or (The Unexpected Virtue of Ignorance)',2014],['Spotlight',2015],['Beetlejuice',1988],['Beetlejuice Beetlejuice',2024])},
  {kind:'a',name:'Michael Fassbender',set:L(['X-Men: First Class',2011],['X-Men: Days of Future Past',2014],['The Killer',2023],['Inglourious Basterds',2009],['Prometheus',2012],['Steve Jobs',2015],['Alien: Covenant',2017])},
  {kind:'a',name:'Jennifer Lawrence',set:L(['X-Men: First Class',2011],['X-Men: Days of Future Past',2014],['Passengers',2016],["Don't Look Up",2021],['The Hunger Games',2012],['Silver Linings Playbook',2012],['American Hustle',2013])},
  {kind:'c',name:'Hoyte van Hoytema',set:L(['Interstellar',2014],['Oppenheimer',2023],['Tenet',2020],['Nope',2022],['The Odyssey',2026],['Dunkirk',2017],['Her',2013],['Ad Astra',2019],['Spectre',2015],['Tinker Tailor Soldier Spy',2011])},
  {kind:'c',name:'Roger Deakins',set:L(['Blade Runner 2049',2017],['Sicario',2015],['Skyfall',2012],['Prisoners',2013],['No Country for Old Men',2007],['1917',2019],['The Shawshank Redemption',1994],['Fargo',1996],['True Grit',2010],['Empire of Light',2022],['The Assassination of Jesse James by the Coward Robert Ford',2007])},
  {kind:'c',name:'Greig Fraser',set:L(['Dune',2021],['Dune: Part Two',2024],['The Batman',2022],['Zero Dark Thirty',2012],['The Creator',2023],['Vice',2018],['Rogue One',2016],['Lion',2016],['Let Me In',2010])},
  {kind:'c',name:'Trent Opaloch',set:L(['Elysium',2013],['Chappie',2015],['Captain America: The Winter Soldier',2014],['Captain America: Civil War',2016],['Avengers: Infinity War',2018],['Avengers: Endgame',2019],['District 9',2009],['The Electric State',2025])},
  {kind:'c',name:'Henry Braham',set:L(['Guardians of the Galaxy Vol. 2',2017],['Guardians of the Galaxy Vol. 3',2023],['The Flash',2023],['Superman',2025],['The Suicide Squad',2021],['The Legend of Tarzan',2016])},
  {kind:'s',name:'Marvel movies, every studio',test:f=>MARVEL.has(fkey(f.t,f.y))||/spider-man|x-men|deadpool|avengers|guardians of the galaxy|captain america|iron man|ant-man|doctor strange|black panther|wolverine|venom|fantastic (4|four)/i.test(f.t)||/^thor\b/i.test(f.t)},
  {kind:'s',name:'Star Wars',test:f=>/star wars/i.test(f.t)||SW.has(fkey(f.t,f.y))},
  {kind:'s',name:'DC movies, every studio',test:f=>/batman|superman|supermen|justice league|aquaman|wonder woman|suicide squad|shazam|green lantern|black adam|joker|injustice|supergirl|watchmen|constantine/i.test(f.t)||f.t==='The Flash'||f.t==='Blue Beetle'},
  {kind:'s',name:'Harry Potter',test:f=>/^harry potter/i.test(f.t)},
  {kind:'s',name:'Japanese Godzilla',test:f=>/godzilla/i.test(f.t)&&!/kong/i.test(f.t)&&![1998,2014,2019].includes(f.y)},
  {kind:'s',name:'Planet of the Apes reboot',test:f=>/planet of the apes/i.test(f.t)&&f.y>=2011},
  {kind:'s',name:'Spider-Man films',feat:1,test:f=>/spider-man/i.test(f.t)},
  {kind:'s',name:'Batman films',test:f=>/batman/i.test(f.t)},
  {kind:'s',name:'MonsterVerse',test:f=>(/kong/i.test(f.t)&&f.y>=2017)||(/godzilla/i.test(f.t)&&[2014,2019].includes(f.y))}
];

/* Parse a Letterboxd RSS feed: raw XML, or text copied from a browser's XML view */
function parseFeed(text){
  const src=String(text||''),out=[];
  const blocks=src.match(/<item\b[\s\S]*?<\/item>/g)||[];
  const dec=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/&amp;/g,'&');
  const tag=(b,name)=>{
    const m=b.match(new RegExp('<'+name.replace(':','\\:')+'\\b[^>]*>([\\s\\S]*?)</'+name.replace(':','\\:')+'>'));
    if(!m)return '';
    const v=m[1].trim(),cd=v.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
    return cd?cd[1]:dec(v);
  };
  for(const b of blocks){
    const title=tag(b,'letterboxd:filmTitle');
    if(!title)continue;
    const guid=tag(b,'guid'),link=tag(b,'link');
    if(/letterboxd-list-/.test(guid)||/\/list\//.test(link))continue;
    let desc=tag(b,'description');
    if(/&lt;p/i.test(desc))desc=dec(desc);
    const body=desc.replace(/<p>\s*<img[^>]*>\s*<\/p>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    const hasReview=!/^letterboxd-watch-/.test(guid)&&!!body&&!/^Watched on [^.]*\.?$/.test(body);
    const pubRaw=tag(b,'pubDate'),pd=new Date(pubRaw),watched=tag(b,'letterboxd:watchedDate');
    const pub=isNaN(pd)?watched:[pd.getFullYear(),String(pd.getMonth()+1).padStart(2,'0'),String(pd.getDate()).padStart(2,'0')].join('-');
    const r=tag(b,'letterboxd:memberRating');
    const id=(guid||link).replace(/^https?:\/\/[^/]+\//,'').replace(/[^A-Za-z0-9_-]+/g,'-').slice(0,180);
    if(!id)continue;
    out.push({id,guid,link:/^https:\/\//.test(link)?link:'',title,year:Number(tag(b,'letterboxd:filmYear'))||0,
      rating:r===''?null:Number(r),watched,rewatch:tag(b,'letterboxd:rewatch')==='Yes'?'Yes':'',
      pub,pubRaw,ts:isNaN(pd)?0:pd.getTime(),hasReview,desc:desc.slice(0,60000)});
  }
  return out;
}

/* Merge base data with saved feed entries into every figure the page shows */
function compute(base,entries){
  const films=new Map();
  let latest='';
  for(const [t,y,r,d] of base.films){films.set(fkey(t,y),{t,y,r,d});if(d>latest)latest=d;}
  const sorted=entries.slice().sort((a,b)=>(a.ts||0)-(b.ts||0)||String(a.pub).localeCompare(String(b.pub)));
  for(const e of sorted){
    if(e.pub>latest)latest=e.pub;
    if(e.rating===null||e.rating===undefined||isNaN(e.rating))continue;
    const k=fkey(e.title,e.year),cur=films.get(k);
    if(!cur)films.set(k,{t:e.title,y:e.year,r:e.rating,d:e.pub});
    else if(cur.r!==e.rating&&e.pub>=cur.d){cur.r=e.rating;cur.d=e.pub;}
  }
  const all=[...films.values()];
  const n=all.length,avg=n?all.reduce((s,f)=>s+f.r,0)/n:0;
  const steps=[0.5,1,1.5,2,2.5,3,3.5,4,4.5,5];
  const hist=steps.map(s=>({s,c:all.filter(f=>f.r===s).length}));
  const baseKeys=new Map();
  for(const [t,y,w] of base.reviewKeys){const k=fkey(t,y)+'|'+w;baseKeys.set(k,(baseKeys.get(k)||0)+1);}
  const feedKeys=new Map();
  for(const e of entries)if(e.hasReview){const k=fkey(e.title,e.year)+'|'+e.watched;feedKeys.set(k,(feedKeys.get(k)||0)+1);}
  let extra=0;for(const [k,c] of feedKeys)extra+=Math.max(0,c-(baseKeys.get(k)||0));
  const groups=GROUPS.map(g=>{
    const fs=all.filter(f=>g.set?g.set.has(fkey(f.t,f.y)):g.test(f)).sort((a,b)=>a.r-b.r||a.t.localeCompare(b.t));
    return {kind:g.kind,feat:!!g.feat,name:g.name,films:fs,avg:fs.length?fs.reduce((s,f)=>s+f.r,0)/fs.length:null};
  }).filter(g=>g.films.length>=4||(g.films.length===3&&g.avg>4)).sort((a,b)=>b.avg-a.avg||b.films.length-a.films.length);
  const DEC=[['Before 1960','pre-60',0,1959],['1960s','60s',1960,1969],['1970s','70s',1970,1979],['1980s','80s',1980,1989],['1990s','90s',1990,1999],['2000s','00s',2000,2009],['2010s','10s',2010,2019],['2020s','20s',2020,2099]];
  const decades=DEC.map(([label,short,a,b])=>{const fs=all.filter(f=>f.y>=a&&f.y<=b);return {label,short,a,b,n:fs.length,avg:fs.length?fs.reduce((s,f)=>s+f.r,0)/fs.length:null}}).filter(d=>d.n);
  return {decades,films:all,count:n,avg,five:all.filter(f=>f.r===5).length,reviews:base.reviewCount+extra,hist,groups,latest};
}
if(typeof module!=='undefined')module.exports={parseFeed,compute,GROUPS};
