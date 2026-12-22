/* 영어 버전에서 한글 이름 옆에 "한글 | English"로 함께 보일 말 */
const table = (t) => Object.fromEntries(t.trim().split('\n').map((l) => { const [k, ...v] = l.split('|'); return [k, v]; }));
/* 용도: 아이디|이름|설명 */
export const USE_NAME = table(`
versus|Head-to-head|Which one is better?
procon|Pros and cons|Before you decide
before|Before and after|What has changed
weigh|Weighing it up|Which side is heavier?
trio|Three-way comparison|Three things at a glance
spec|Spec table|Compare by the numbers
plans|Choosing a plan|The tier that suits you
abtest|A/B test|Which version did better
overlap|Overlap|What is shared, what is not
shape|Skill shape|Many criteria in one picture
gap|Goal vs now|How far is left?
tier|Tier list|Ranked from the top
stars|Star ratings|Reviews in one place
bench|Benchmark|Measured the same way
myth|Myths and facts|What people get wrong
switch|Better swaps|This instead of that
follow|Step-by-step guide|From start to finish
loop|Cycle|The end starts it again
sift|Funnel|Numbers that keep narrowing
decide|Decision path|Find it by yes or no
workflow|Workflow|Who hands over what
board|Progress board|To do, doing, done
cook|Recipe steps|From ingredients to table
start|Welcome guide|Settle in from day one
idea|Idea to product|From problem to test
line|Production line|What goes in and comes out
gate|Checkpoints|Pass to move on
fix|Troubleshooting|One cause at a time
grow|Growth stages|From small to large
era|History timeline|What happened when
ahead|Roadmap|What comes next
daily|Daily routine|From morning to night
stone|Milestones|The big moments so far
updown|Vertical timeline|Easy to read on a phone
decade|Ten years in review|One scene per year
career|Career path|Learning and work in order
sprint|Two-week plan|Work in short bursts
version|Changelog|What changed in each version
eventday|Event-day schedule|What happens at what time
season|Through the seasons|From spring to winter
countdown|Countdown|Until the big day
bars|Bar chart|How big is the difference?
share|Shares|How much of the whole
rank|Ranking|Starting with the most
trend|Trend line|Change over time
bignum|One big number|The number to remember
overview|Dashboard|Key measures in one place
watch|Live monitor|Watch it in real time
survey|Survey results|What people think
meter|Gauge|Where are we now?
spreadout|Distribution|Where values gather
layered|Stacked bars|The total and its parts
area|Area chart|Amounts that rise and fall
bubble|Bubble chart|Three measures at once
heat|Heat map|When is it busiest?
blocks|Treemap|Largest blocks first
tiles|Hundred squares|How many out of 100
spark|Small trend lines|Many trends side by side
progress|Progress bars|How far along
facts|Facts and figures|Short facts with numbers
sum|Adding it up|Plus, minus, total
spread|Mind map|One idea, many branches
layer|Layers|From the base up
four|Four quadrants|Sorted by two criteria
family|Team chart|Who works with whom
parts|Taking it apart|What it is made of
cause|Finding causes|Why did this happen?
people|People map|What they give and receive
iceberg|Seen and unseen|Above and below the water
chain|Supply journey|From maker to home
sort|Types|Grouped by kind
bridge|Bridge to a solution|From problem to answer
circle|Inside out|From near to far
single|One-sentence summary|Remember just this
must|Must-know facts|Several short facts
check|Checklist|Leave nothing out
meeting|Meeting notes|Decisions and tasks
newsbrief|News brief|Today's news in short
qa|Q&A|Common questions
tips|Tips|Ready to use right away
lists|Top ten list|Sorted by number
report|Report on one page|A long report made short
quote|Quote|Words that stay with you
onebook|Book summary|Keep what you read
word|Word cards|Easy to memorize
lab|Lab steps|From setup to result
concept|Concept map|Linking ideas
quiz|Quiz cards|Can you guess?
formula|Formulas|And when to use them
lesson|Class notes|What I learned today
kids|Explained for kids|Easy words, big pictures
science|How it works|The science behind it
studyplan|Study plan|What to finish by when
pathway|Learning path|What to learn first
skills|Skill tree|Learned and still to learn
ability|Skills matrix|Levels at a glance
talk|Talk notes|Keep what you heard
workshop|Workshop|Schedule and materials
cheat|Cheat sheet|Look it up, no memorizing
periodic|Table of cells|A pattern you can see
history|A moment in history|What happened that day
grammar|Grammar|Pick the right word
strong|SWOT|Where we stand
path|Customer journey|From the first meeting
goal|Goals and key results|How we will measure it
model|Business model|A business on one page
lean|Lean start|What to test first
market|Market size|Our share of the whole
income|Income streams|Where money comes from
invest|Investor one-pager|Why now
monthly|Monthly results|Wins and fixes
quarter|Quarterly report|Trend and conclusion
strategy|Strategy map|Steps that lead to the goal
funnel2|Marketing funnel|What to do at each stage
place|Positioning|Where we stand apart
rivals|Competitors|Who does what well
money|Money flow|Earned, spent, left over
balance|Balance sheet|Owned and owed
basket|Allocation|How much goes where
risk|Risk map|How often, how serious
partners|Partners|Helping each other
monthlypay|Subscription cycle|Customers who join and leave
pitch|Thirty-second pitch|Short and strong
worth|Is it worth it?|Costs and benefits
product|Product overview|Features on one page
hire|Hiring notice|Who we are looking for
persona|Customer portrait|Who is it for?
system|System map|What connects to what
stackup|Tech stack|Shown in layers
api|Request and response|Ask and answer in order
network|Network map|Wired and wireless
safety|Staying safe|How to prevent harm
securityboard|Security board|Are we safe now?
ai|How AI answers|Ask, search, answer
learnloop|Training a model|Collect, teach, check
cloud|Cloud service|What sits where
devops|Build and release|A loop that never stops
iot|Connected things|Sense, send, act
data|Data pipeline|Collect, clean, show
micro|Small services|Separate yet together
howto|Device setup|The first time you turn it on
move|Workout order|One move at a time
pose|Poses|See the shape of each one
menu|Weekly meals|Every day at a glance
nutrient|Nutrition|What it has and how much
calorie|Calories compared|Eat and move in balance
recipeinfo|Recipe and nutrition|How to cook, what is in it
symptom|Body signals|When to see a doctor
mind|Caring for the mind|Ways to catch your breath
sleep|Better sleep|From evening to morning
skin|Skincare order|Morning and evening
checkup|Health checkup|Before, during and after
habit|Habit tracker|Color one in each day
week|Weekly planner|Seven days on one page
spend|Spending|How much goes where
pet|Pet care|What to do each day
clean|Sharing chores|Who does what
firstaid|First aid|Stay calm and act
birthday|Invitation|When and where
course|Travel route|Every stop in order
pack|Packing list|What goes in the bag
city|City at a glance|Sights and food
country|Two countries|Choose where to go
stay|Places to stay|How each room differs
flight|Flight details|Everything for the day
budget2|Travel budget|How much goes where
play|Things to do|Who each one suits
festival|Festival guide|When, where and what
foodtour|Food walk|One bite at each stop
hike|Hiking trail|The way up and down
match|Match stats|One game in numbers
camp|Camping prep|From tent to fire
guide|Visitor guide|Even for first-timers
budget|Budget split|Where it is spent
safe|Emergency guide|What to do at once
factory|How it is made|From material to product
smart|Smart factory|Machines that talk
energy|Energy mix|What power is made from
carbon|Carbon footprint|Where most of it comes from
rules|Rules|Allowed and not allowed
policy|Policy compared|What will change
house|Housing trends|How the area is moving
goals|Shared goals|Many goals in boxes
vote|Election results|Numbers shown fairly
waste|Sorting waste|Tricky recycling
notice|Notice|Please read this
volunteer|Volunteer call|Finding people to join
verse|Bible verse|A verse for the week
sermon|Sermon notes|Remember three points
life|Life story|The road they walked
biblehistory|Story of the Bible|From beginning to end
order|Worship order|For first-time visitors
churchyear|Church year|How the year flows
sunday|Sunday school|For children and parents
pray|Prayer guide|What to pray first
hymn|About a hymn|The story in the song
churchnum|Church report|The year in numbers
mission|Mission news|Stories sent and received
`);
/* 화풍: 아이디|설명 (이름은 en.js) */
export const LOOK_SUB = table(`
pop|Pop art with visible print dots
news|A yellowed old newspaper page
water|Watercolor with plenty of water
oil|Thickly painted oils
mini|White space and very wide margins
graf|Spray paint on a wall
comic|A bright comic book
manga|A black-and-white manga page
anime|Clear sky and fluffy clouds
cute|Round, chubby and sweet
collage|Torn paper and magazine scraps
mag|A high-end magazine spread
iso|A 3D model seen from above
ink|Ink on fibrous Korean paper
postit|Sticky notes on a wall
pastel|Soft, powdery pastels
chalk|Chalk on a deep green board
paper|Layers of cut colored paper
clay|Round hand-shaped clay models
crayon|A child's crayon drawing
hand|Thick pen on a white notebook
poster|A poster built from big shapes
retro|An old travel poster in few colors
pixel|An old game screen in square dots
neon|Signs glowing in a violet night
synth|A retro vision of the future
blue|Thin white lines on blue paper
glass|Clear panels over a color blend
brutal|A raw, undecorated layout
term|Green text on an old black screen
stained|Colored glass split by dark lead
stitch|Thread stitched on linen
wood|A print carved in wood
minhwa|Old Korean folk painting
pencil|A sketch in pencil only
flat|Flat areas of color, no outlines
story|A scene from a bedtime book
marker|A designer's quick marker sketch
ballpen|Blue pen doodles on lined paper
oneline|Drawn in one unbroken line
pointil|Made of countless tiny dots
cubism|One subject seen from many sides
surreal|A dreamlike landscape
botanic|A page from an old plant book
engrave|A print from an old encyclopedia
riso|Printed in two or three bright inks
deco|Black and gold ornament
nouveau|A poster wrapped in vines
bauhaus|A geometric Bauhaus layout
cinema|A poster for a coming film
photo|Facts over one large real-looking photo
receipt|A long printed receipt
stamp|Stamps kept in an album
sticker|Stickers with white borders
origami|Paper cranes and boats
mosaic|A mural of small tile pieces
felt|Dolls made of needled wool
knit|A knitted sweater pattern
denim|Patches on blue denim
china|Blue painting on white porcelain
najeon|Shell inlaid in black lacquer
bojagi|Ramie scraps sewn together
dancheong|Painted eaves of a Korean palace
toy|A world of snap-together bricks
diorama|A tiny model village on a desk
lowpoly|Scenery made of triangles
space|A universe full of stars
cyber|A future city in the rain
holo|Foil that changes color as it tilts
oldmap|An old treasure map with burnt edges
noir|A scene from an old detective film
webtoon|A webtoon you scroll on a phone
clean|Clean and ready for a report
dark|A dark dashboard screen
`);
/* 메뉴와 버튼 */
export const UI = {
  '창의력': 'Creative', '비교하기': 'Compare', '순서와 과정': 'Process', '시간 흐름': 'Timeline', '숫자와 통계': 'Numbers', '구조와 관계': 'Structure', '요약과 정리': 'Summary', '배우기': 'Learning', '일과 사업': 'Business', '기술과 시스템': 'Technology', '생활과 건강': 'Life & health', '여행과 나들이': 'Travel', '마을과 공공': 'Community', '신앙': 'Faith',
  '그림과 회화': 'Drawing & art', '만화와 캐릭터': 'Comics', '포스터와 인쇄': 'Poster & print', '공예와 재료': 'Craft', '우리 전통': 'Korean style', '입체와 사진': '3D & photo', '화면과 미래': 'Screen & future', '지도와 보고서': 'Map & report',
  '전체': 'All', '용도로': 'By use', '화풍으로': 'By style', '고르기': 'Browse', '만들기': 'Create', '내 프롬프트': 'My prompts', '설정': 'Settings',
  '무엇을 한 장에 담을까요?': 'What will you put on one page?', '찾는 것이 없습니다': 'Nothing found', '전체 보기': 'Show all',
  '내용': 'Content', '화풍': 'Style', '모양': 'Layout', '보낼 곳': 'Send to', '용도 바꾸기': 'Change use', '주제': 'Topic', '칸 이름': 'Section names', '담을 내용': 'Your notes', '방향': 'Shape', '정보량': 'Detail', '중심 색': 'Main color',
  '가로': 'Landscape', '세로': 'Portrait', '폰 화면': 'Phone', '정사각': 'Square', '간단히': 'Simple', '보통': 'Medium', '자세히': 'Detailed', '화풍 그대로': 'Style default', '내 색으로': 'My color', '어울림': 'Fits', '간단히 보기': 'Show less',
  '노트북LM': 'NotebookLM', '나노바나나': 'Nano Banana', '미드저니': 'Midjourney', '프롬프트': 'Prompt', '복사': 'Copy', '프롬프트 복사': 'Copy prompt', '저장': 'Save', '고친 것 저장': 'Save changes',
  '즐겨찾기': 'Favorites', '즐겨찾기가 비어 있습니다': 'No favorites yet', '아직 저장한 프롬프트가 없습니다': 'No saved prompts yet', '용도 고르러 가기': 'Browse uses',
  '화면 밝기': 'Appearance', '시스템': 'System', '라이트': 'Light', '다크': 'Dark', '기기끼리 맞추기': 'Sync devices', '백업': 'Backup', '파일로 내려받기': 'Download file', '파일 불러오기': 'Load file', '앱으로 설치': 'Install as an app', '설치하기': 'Install', '앱 정보': 'About', '구글 드라이브 연결': 'Connect Google Drive', '구글 창에서 로그인해 주세요': 'Sign in with Google', '지금 맞추기': 'Sync now', '연결 끊기': 'Disconnect',
  '연결 안 됨': 'Not connected', '다시 연결 필요': 'Reconnect', '맞추는 중': 'Syncing', '동기화됨': 'Synced', '인터넷 없음': 'Offline', '동기화 오류': 'Sync error', '곧 올립니다': 'Saving soon'
};
