// ===== DATA.JS - Teams, Squads, Positions, Commentary Templates =====

const TEAMS=[
{id:'CSK',name:'Chennai Super Kings',short:'CSK',bg:'linear-gradient(135deg,#CCAA00,#F5C518)',c:'#F5C518'},
{id:'DC',name:'Delhi Capitals',short:'DC',bg:'linear-gradient(135deg,#1A3A8A,#4B7BEC)',c:'#4B7BEC'},
{id:'GT',name:'Gujarat Titans',short:'GT',bg:'linear-gradient(135deg,#1A3350,#4F94CD)',c:'#4F94CD'},
{id:'KKR',name:'Kolkata Knight Riders',short:'KKR',bg:'linear-gradient(135deg,#2E0854,#7B3FA0)',c:'#7B3FA0'},
{id:'LSG',name:'Lucknow Super Giants',short:'LSG',bg:'linear-gradient(135deg,#0D47A1,#42A5F5)',c:'#42A5F5'},
{id:'MI',name:'Mumbai Indians',short:'MI',bg:'linear-gradient(135deg,#004BA0,#0078D7)',c:'#0078D7'},
{id:'PBKS',name:'Punjab Kings',short:'PBKS',bg:'linear-gradient(135deg,#C4380D,#FF5733)',c:'#FF5733'},
{id:'RR',name:'Rajasthan Royals',short:'RR',bg:'linear-gradient(135deg,#B5378E,#E84393)',c:'#E84393'},
{id:'RCB',name:'Royal Challengers Bengaluru',short:'RCB',bg:'linear-gradient(135deg,#A01A1A,#E04040)',c:'#E04040'},
{id:'SRH',name:'Sunrisers Hyderabad',short:'SRH',bg:'linear-gradient(135deg,#D45000,#FF8C00)',c:'#FF8C00'}
];

const SQ={
CSK:[{n:'MS Dhoni',r:'WK',b:72,w:5,o:0,bt:'medium',f:78},{n:'Sanju Samson',r:'WK',b:86,w:5,o:0,bt:'medium',f:75},{n:'Ruturaj Gaikwad',r:'BAT',b:86,w:8,o:0,bt:'medium',f:72},{n:'Dewald Brevis',r:'BAT',b:78,w:12,o:1,bt:'medium',f:70},{n:'Ayush Mhatre',r:'BAT',b:65,w:5,o:0,bt:'medium',f:72},{n:'Kartik Sharma',r:'WK',b:60,w:5,o:0,bt:'medium',f:73},{n:'Sarfaraz Khan',r:'BAT',b:76,w:5,o:0,bt:'medium',f:55},{n:'Urvil Patel',r:'WK',b:62,w:5,o:0,bt:'medium',f:72},{n:'Anshul Kamboj',r:'AR',b:45,w:65,o:0,bt:'pace',f:58},{n:'Jamie Overton',r:'AR',b:55,w:72,o:1,bt:'pace',f:55},{n:'Ramakrishna Ghosh',r:'AR',b:50,w:52,o:0,bt:'pace',f:58},{n:'Prashant Veer',r:'AR',b:52,w:55,o:0,bt:'pace',f:55},{n:'Matthew Short',r:'AR',b:72,w:45,o:1,bt:'spin',f:68},{n:'Aman Khan',r:'AR',b:55,w:48,o:0,bt:'spin',f:60},{n:'Zak Foulkes',r:'AR',b:35,w:60,o:1,bt:'pace',f:50},{n:'Shivam Dube',r:'AR',b:76,w:42,o:0,bt:'medium',f:55},{n:'Khaleel Ahmed',r:'BOWL',b:8,w:76,o:0,bt:'pace',f:50},{n:'Noor Ahmad',r:'BOWL',b:5,w:74,o:1,bt:'spin',f:58},{n:'Mukesh Choudhary',r:'BOWL',b:5,w:68,o:0,bt:'pace',f:48},{n:'Nathan Ellis',r:'BOWL',b:10,w:75,o:1,bt:'pace',f:55},{n:'Shreyas Gopal',r:'BOWL',b:18,w:70,o:0,bt:'spin',f:60},{n:'Gurjapneet Singh',r:'BOWL',b:5,w:65,o:0,bt:'pace',f:48},{n:'Akeal Hosein',r:'BOWL',b:20,w:72,o:1,bt:'spin',f:62},{n:'Matt Henry',r:'BOWL',b:8,w:78,o:1,bt:'pace',f:52},{n:'Rahul Chahar',r:'BOWL',b:5,w:74,o:0,bt:'spin',f:58}],
DC:[{n:'KL Rahul',r:'WK',b:88,w:5,o:0,bt:'medium',f:72},{n:'Karun Nair',r:'BAT',b:74,w:5,o:0,bt:'medium',f:62},{n:'Abishek Porel',r:'WK',b:68,w:5,o:0,bt:'medium',f:74},{n:'Tristan Stubbs',r:'WK',b:75,w:10,o:1,bt:'medium',f:78},{n:'Pathum Nissanka',r:'BAT',b:78,w:5,o:1,bt:'medium',f:68},{n:'Ben Duckett',r:'BAT',b:80,w:5,o:1,bt:'medium',f:65},{n:'David Miller',r:'BAT',b:80,w:5,o:1,bt:'medium',f:72},{n:'Prithvi Shaw',r:'BAT',b:72,w:5,o:0,bt:'medium',f:58},{n:'Sahil Parakh',r:'BAT',b:50,w:5,o:0,bt:'medium',f:60},{n:'Axar Patel',r:'AR',b:55,w:78,o:0,bt:'spin',f:75},{n:'Sameer Rizvi',r:'AR',b:62,w:15,o:0,bt:'medium',f:65},{n:'Ashutosh Sharma',r:'AR',b:65,w:40,o:0,bt:'medium',f:62},{n:'Vipraj Nigam',r:'AR',b:45,w:52,o:0,bt:'spin',f:58},{n:'Ajay Mandal',r:'AR',b:40,w:48,o:0,bt:'spin',f:55},{n:'Tripurana Vijay',r:'AR',b:42,w:45,o:0,bt:'medium',f:58},{n:'Madhav Tiwari',r:'AR',b:48,w:42,o:0,bt:'medium',f:60},{n:'Nitish Rana',r:'AR',b:72,w:25,o:0,bt:'medium',f:62},{n:'Auqib Nabi Dar',r:'AR',b:35,w:68,o:0,bt:'spin',f:55},{n:'Mitchell Starc',r:'BOWL',b:18,w:92,o:1,bt:'pace',f:55},{n:'T. Natarajan',r:'BOWL',b:8,w:78,o:0,bt:'pace',f:52},{n:'Mukesh Kumar',r:'BOWL',b:5,w:74,o:0,bt:'pace',f:50},{n:'Dushmantha Chameera',r:'BOWL',b:5,w:72,o:1,bt:'pace',f:48},{n:'Kuldeep Yadav',r:'BOWL',b:10,w:86,o:0,bt:'spin',f:62},{n:'Kyle Jamieson',r:'BOWL',b:30,w:75,o:1,bt:'pace',f:55},{n:'Lungi Ngidi',r:'BOWL',b:5,w:78,o:1,bt:'pace',f:50}],
GT:[{n:'Shubman Gill',r:'BAT',b:88,w:10,o:0,bt:'medium',f:78},{n:'Sai Sudharsan',r:'BAT',b:78,w:5,o:0,bt:'medium',f:72},{n:'Tom Banton',r:'WK',b:72,w:5,o:1,bt:'medium',f:73},{n:'Glenn Phillips',r:'WK',b:76,w:35,o:1,bt:'medium',f:80},{n:'Shahrukh Khan',r:'BAT',b:72,w:10,o:0,bt:'medium',f:60},{n:'Jos Buttler',r:'WK',b:88,w:5,o:1,bt:'medium',f:82},{n:'Anuj Rawat',r:'WK',b:60,w:5,o:0,bt:'medium',f:72},{n:'Kumar Kushagra',r:'WK',b:58,w:5,o:0,bt:'medium',f:70},{n:'Jason Holder',r:'AR',b:55,w:75,o:1,bt:'pace',f:62},{n:'Rashid Khan',r:'AR',b:35,w:90,o:1,bt:'spin',f:78},{n:'Washington Sundar',r:'AR',b:48,w:72,o:0,bt:'spin',f:68},{n:'Manav Suthar',r:'AR',b:20,w:65,o:0,bt:'spin',f:58},{n:'Rahul Tewatia',r:'AR',b:68,w:45,o:0,bt:'spin',f:62},{n:'Nishant Sindhu',r:'AR',b:50,w:45,o:0,bt:'medium',f:60},{n:'Jayant Yadav',r:'AR',b:35,w:62,o:0,bt:'spin',f:58},{n:'Ashok Sharma',r:'AR',b:48,w:50,o:0,bt:'pace',f:55},{n:'Kagiso Rabada',r:'BOWL',b:8,w:90,o:1,bt:'pace',f:55},{n:'Mohammed Siraj',r:'BOWL',b:8,w:80,o:0,bt:'pace',f:52},{n:'Prasidh Krishna',r:'BOWL',b:5,w:76,o:0,bt:'pace',f:50},{n:'Sai Kishore',r:'BOWL',b:10,w:68,o:0,bt:'spin',f:60},{n:'Gurnoor Brar',r:'BOWL',b:15,w:62,o:0,bt:'pace',f:55},{n:'Ishant Sharma',r:'BOWL',b:5,w:65,o:0,bt:'pace',f:45},{n:'Arshad Khan',r:'BOWL',b:5,w:60,o:0,bt:'spin',f:55},{n:'Luke Wood',r:'BOWL',b:8,w:70,o:1,bt:'pace',f:50},{n:'Prithvi Raj Yarra',r:'BOWL',b:5,w:50,o:0,bt:'pace',f:48}],
KKR:[{n:'Ajinkya Rahane',r:'BAT',b:78,w:5,o:0,bt:'medium',f:58},{n:'Angkrish Raghuvanshi',r:'BAT',b:58,w:5,o:0,bt:'medium',f:72},{n:'Manish Pandey',r:'BAT',b:72,w:5,o:0,bt:'medium',f:70},{n:'Rahul Tripathi',r:'BAT',b:74,w:5,o:0,bt:'medium',f:68},{n:'Rinku Singh',r:'BAT',b:80,w:8,o:0,bt:'medium',f:75},{n:'Rovman Powell',r:'BAT',b:76,w:10,o:1,bt:'medium',f:65},{n:'Finn Allen',r:'WK',b:78,w:5,o:1,bt:'medium',f:75},{n:'Tejasvi Singh',r:'BAT',b:52,w:5,o:0,bt:'medium',f:65},{n:'Tim Seifert',r:'WK',b:70,w:5,o:1,bt:'medium',f:74},{n:'Anukul Roy',r:'AR',b:42,w:55,o:0,bt:'spin',f:60},{n:'Cameron Green',r:'AR',b:78,w:72,o:1,bt:'pace',f:72},{n:'Daksh Kamra',r:'AR',b:40,w:45,o:0,bt:'spin',f:58},{n:'Ramandeep Singh',r:'AR',b:62,w:45,o:0,bt:'medium',f:70},{n:'Rachin Ravindra',r:'AR',b:72,w:60,o:1,bt:'spin',f:72},{n:'Sarthak Ranjan',r:'AR',b:38,w:42,o:0,bt:'medium',f:60},{n:'Sunil Narine',r:'AR',b:68,w:82,o:1,bt:'spin',f:75},{n:'Prashant Solanki',r:'AR',b:30,w:55,o:0,bt:'spin',f:55},{n:'Varun Chakravarthy',r:'BOWL',b:8,w:84,o:0,bt:'spin',f:58},{n:'Akash Deep',r:'BOWL',b:5,w:72,o:0,bt:'pace',f:50},{n:'Harshit Rana',r:'BOWL',b:15,w:78,o:0,bt:'pace',f:55},{n:'Kartik Tyagi',r:'BOWL',b:5,w:62,o:0,bt:'pace',f:48},{n:'Matheesha Pathirana',r:'BOWL',b:5,w:88,o:1,bt:'pace',f:45},{n:'Umran Malik',r:'BOWL',b:5,w:74,o:0,bt:'pace',f:42},{n:'Vaibhav Arora',r:'BOWL',b:5,w:68,o:0,bt:'pace',f:50},{n:'Luvnith Sisodia',r:'WK',b:48,w:5,o:0,bt:'medium',f:70}],
LSG:[{n:'Abdul Samad',r:'BAT',b:68,w:12,o:0,bt:'medium',f:68},{n:'Ayush Badoni',r:'BAT',b:72,w:15,o:0,bt:'medium',f:72},{n:'Matthew Breetzke',r:'BAT',b:65,w:5,o:1,bt:'medium',f:65},{n:'Himmat Singh',r:'BAT',b:58,w:5,o:0,bt:'medium',f:60},{n:'Aiden Markram',r:'BAT',b:76,w:48,o:1,bt:'medium',f:75},{n:'Akshat Raghuwanshi',r:'BAT',b:52,w:5,o:0,bt:'medium',f:65},{n:'Rishabh Pant',r:'WK',b:86,w:5,o:0,bt:'medium',f:82},{n:'Nicholas Pooran',r:'WK',b:82,w:5,o:1,bt:'medium',f:78},{n:'Josh Inglis',r:'WK',b:78,w:5,o:1,bt:'medium',f:76},{n:'Arshin Kulkarni',r:'AR',b:55,w:42,o:0,bt:'medium',f:62},{n:'Wanindu Hasaranga',r:'AR',b:38,w:82,o:1,bt:'spin',f:72},{n:'Mitchell Marsh',r:'AR',b:76,w:68,o:1,bt:'pace',f:60},{n:'Shahbaz Ahmed',r:'AR',b:58,w:55,o:0,bt:'spin',f:65},{n:'Digvesh Rathi',r:'AR',b:35,w:52,o:0,bt:'spin',f:55},{n:'Mukul Choudhary',r:'AR',b:30,w:58,o:0,bt:'pace',f:50},{n:'M. Siddharth',r:'BOWL',b:5,w:68,o:0,bt:'spin',f:58},{n:'Akash Singh',r:'BOWL',b:5,w:62,o:0,bt:'pace',f:48},{n:'Avesh Khan',r:'BOWL',b:8,w:76,o:0,bt:'pace',f:50},{n:'Mohammed Shami',r:'BOWL',b:5,w:85,o:0,bt:'pace',f:48},{n:'Mohsin Khan',r:'BOWL',b:5,w:74,o:0,bt:'pace',f:45},{n:'Anrich Nortje',r:'BOWL',b:5,w:86,o:1,bt:'pace',f:50},{n:'Prince Yadav',r:'BOWL',b:5,w:58,o:0,bt:'spin',f:55},{n:'Arjun Tendulkar',r:'BOWL',b:20,w:55,o:0,bt:'pace',f:52},{n:'Mayank Yadav',r:'BOWL',b:5,w:82,o:0,bt:'pace',f:45},{n:'Naman Tiwari',r:'BOWL',b:5,w:50,o:0,bt:'pace',f:48}],
MI:[{n:'Rohit Sharma',r:'BAT',b:88,w:15,o:0,bt:'medium',f:68},{n:'Suryakumar Yadav',r:'BAT',b:90,w:10,o:0,bt:'medium',f:80},{n:'Robin Minz',r:'WK',b:62,w:5,o:0,bt:'medium',f:73},{n:'Sherfane Rutherford',r:'BAT',b:75,w:10,o:1,bt:'medium',f:65},{n:'Ryan Rickelton',r:'WK',b:75,w:5,o:1,bt:'medium',f:72},{n:'Quinton de Kock',r:'WK',b:85,w:5,o:1,bt:'medium',f:80},{n:'Danish Malewar',r:'BAT',b:55,w:5,o:0,bt:'medium',f:65},{n:'Tilak Varma',r:'BAT',b:82,w:12,o:0,bt:'medium',f:75},{n:'Hardik Pandya',r:'AR',b:78,w:72,o:0,bt:'pace',f:72},{n:'Shardul Thakur',r:'AR',b:40,w:72,o:0,bt:'pace',f:55},{n:'Corbin Bosch',r:'AR',b:45,w:65,o:1,bt:'pace',f:55},{n:'Mitchell Santner',r:'AR',b:52,w:70,o:1,bt:'spin',f:70},{n:'Naman Dhir',r:'AR',b:62,w:15,o:0,bt:'medium',f:65},{n:'Raj Bawa',r:'AR',b:55,w:52,o:0,bt:'pace',f:58},{n:'Will Jacks',r:'AR',b:80,w:55,o:1,bt:'spin',f:72},{n:'Atharva Ankolekar',r:'BOWL',b:15,w:62,o:0,bt:'spin',f:55},{n:'Mayank Markande',r:'BOWL',b:5,w:65,o:0,bt:'spin',f:52},{n:'AM Ghazanfar',r:'BOWL',b:5,w:70,o:1,bt:'spin',f:55},{n:'Raghu Sharma',r:'BOWL',b:5,w:55,o:0,bt:'spin',f:50},{n:'Ashwani Kumar',r:'BOWL',b:5,w:58,o:0,bt:'pace',f:45},{n:'Deepak Chahar',r:'BOWL',b:22,w:78,o:0,bt:'pace',f:55},{n:'Jasprit Bumrah',r:'BOWL',b:12,w:95,o:0,bt:'pace',f:60},{n:'Trent Boult',r:'BOWL',b:8,w:88,o:1,bt:'pace',f:52},{n:'Mohammed Izhar',r:'BOWL',b:5,w:52,o:0,bt:'pace',f:48},{n:'Mayank Rawat',r:'BAT',b:48,w:5,o:0,bt:'medium',f:58}],
PBKS:[{n:'Shreyas Iyer',r:'BAT',b:86,w:8,o:0,bt:'medium',f:68},{n:'Harnoor Singh',r:'BAT',b:55,w:5,o:0,bt:'medium',f:65},{n:'Nehal Wadhera',r:'BAT',b:62,w:5,o:0,bt:'medium',f:60},{n:'Priyansh Arya',r:'BAT',b:58,w:5,o:0,bt:'medium',f:68},{n:'Pyla Avinash',r:'BAT',b:52,w:5,o:0,bt:'medium',f:62},{n:'Prabhsimran Singh',r:'WK',b:68,w:5,o:0,bt:'medium',f:74},{n:'Vishnu Vinod',r:'WK',b:60,w:5,o:0,bt:'medium',f:72},{n:'Azmatullah Omarzai',r:'AR',b:65,w:68,o:1,bt:'pace',f:65},{n:'Ben Dwarshuis',r:'AR',b:25,w:72,o:1,bt:'pace',f:52},{n:'Cooper Connolly',r:'AR',b:60,w:55,o:1,bt:'medium',f:68},{n:'Harpreet Brar',r:'AR',b:38,w:70,o:0,bt:'spin',f:62},{n:'Marco Jansen',r:'AR',b:40,w:82,o:1,bt:'pace',f:58},{n:'Marcus Stoinis',r:'AR',b:78,w:68,o:1,bt:'pace',f:72},{n:'Mitchell Owen',r:'AR',b:70,w:35,o:1,bt:'medium',f:70},{n:'Musheer Khan',r:'AR',b:68,w:42,o:0,bt:'spin',f:68},{n:'Shashank Singh',r:'AR',b:72,w:35,o:0,bt:'medium',f:65},{n:'Suryansh Shedge',r:'AR',b:55,w:45,o:0,bt:'medium',f:65},{n:'Pravin Dubey',r:'AR',b:28,w:62,o:0,bt:'spin',f:58},{n:'Yuzvendra Chahal',r:'BOWL',b:5,w:84,o:0,bt:'spin',f:55},{n:'Arshdeep Singh',r:'BOWL',b:10,w:84,o:0,bt:'pace',f:55},{n:'Lockie Ferguson',r:'BOWL',b:5,w:86,o:1,bt:'pace',f:52},{n:'Vijaykumar Vyshak',r:'BOWL',b:5,w:65,o:0,bt:'pace',f:50},{n:'Vishal Nishad',r:'BOWL',b:5,w:50,o:0,bt:'pace',f:48},{n:'Xavier Bartlett',r:'BOWL',b:10,w:72,o:1,bt:'pace',f:52},{n:'Yash Thakur',r:'BOWL',b:5,w:62,o:0,bt:'pace',f:48}],
RR:[{n:'Yashasvi Jaiswal',r:'BAT',b:88,w:10,o:0,bt:'medium',f:75},{n:'Shimron Hetmyer',r:'BAT',b:78,w:5,o:1,bt:'medium',f:58},{n:'Shubham Dubey',r:'BAT',b:58,w:5,o:0,bt:'medium',f:62},{n:'Vaibhav Suryavanshi',r:'BAT',b:65,w:5,o:0,bt:'medium',f:74},{n:'Lhuan-dre Pretorius',r:'BAT',b:72,w:15,o:1,bt:'medium',f:65},{n:'Dhruv Jurel',r:'WK',b:72,w:5,o:0,bt:'medium',f:80},{n:'Ravi Singh',r:'WK',b:52,w:5,o:0,bt:'medium',f:72},{n:'Donovan Ferreira',r:'AR',b:62,w:35,o:1,bt:'medium',f:65},{n:'Ravindra Jadeja',r:'AR',b:72,w:82,o:0,bt:'spin',f:85},{n:'Sam Curran',r:'AR',b:65,w:72,o:1,bt:'pace',f:70},{n:'Riyan Parag',r:'AR',b:74,w:42,o:0,bt:'spin',f:72},{n:'Yudhvir Singh',r:'AR',b:48,w:45,o:0,bt:'pace',f:60},{n:'Aman Rao',r:'AR',b:35,w:40,o:0,bt:'medium',f:58},{n:'Brijesh Sharma',r:'AR',b:30,w:42,o:0,bt:'medium',f:55},{n:'Ravi Bishnoi',r:'BOWL',b:5,w:80,o:0,bt:'spin',f:65},{n:'Yash Raj Punja',r:'BOWL',b:5,w:50,o:0,bt:'pace',f:48},{n:'Vignesh Puthur',r:'BOWL',b:5,w:52,o:0,bt:'pace',f:48},{n:'Jofra Archer',r:'BOWL',b:20,w:88,o:1,bt:'pace',f:62},{n:'Kwena Maphaka',r:'BOWL',b:5,w:68,o:1,bt:'pace',f:50},{n:'Nandre Burger',r:'BOWL',b:5,w:72,o:1,bt:'pace',f:48},{n:'Sandeep Sharma',r:'BOWL',b:8,w:72,o:0,bt:'pace',f:52},{n:'Tushar Deshpande',r:'BOWL',b:5,w:70,o:0,bt:'pace',f:48},{n:'Sushant Mishra',r:'BOWL',b:5,w:58,o:0,bt:'pace',f:45},{n:'Adam Milne',r:'BOWL',b:5,w:72,o:1,bt:'pace',f:50},{n:'Kuldeep Sen',r:'BOWL',b:5,w:65,o:0,bt:'pace',f:48}],
RCB:[{n:'Virat Kohli',r:'BAT',b:92,w:10,o:0,bt:'medium',f:85},{n:'Rajat Patidar',r:'BAT',b:82,w:8,o:0,bt:'medium',f:72},{n:'Tim David',r:'BAT',b:78,w:12,o:1,bt:'medium',f:62},{n:'Devdutt Padikkal',r:'BAT',b:76,w:5,o:0,bt:'medium',f:68},{n:'Phil Salt',r:'WK',b:84,w:5,o:1,bt:'medium',f:78},{n:'Jitesh Sharma',r:'WK',b:72,w:5,o:0,bt:'medium',f:75},{n:'Jordan Cox',r:'WK',b:65,w:5,o:1,bt:'medium',f:73},{n:'Jacob Bethell',r:'BAT',b:75,w:25,o:1,bt:'medium',f:72},{n:'Venkatesh Iyer',r:'AR',b:72,w:42,o:0,bt:'medium',f:65},{n:'Krunal Pandya',r:'AR',b:60,w:70,o:0,bt:'spin',f:62},{n:'Swapnil Singh',r:'AR',b:45,w:55,o:0,bt:'spin',f:58},{n:'Romario Shepherd',r:'AR',b:48,w:68,o:1,bt:'pace',f:58},{n:'Satwik Deswal',r:'AR',b:40,w:42,o:0,bt:'medium',f:60},{n:'Kanishk Chouhan',r:'AR',b:35,w:48,o:0,bt:'medium',f:58},{n:'Vihaan Malhotra',r:'AR',b:38,w:40,o:0,bt:'medium',f:60},{n:'Bhuvneshwar Kumar',r:'BOWL',b:15,w:82,o:0,bt:'pace',f:65},{n:'Josh Hazlewood',r:'BOWL',b:10,w:90,o:1,bt:'pace',f:58},{n:'Rasikh Salam',r:'BOWL',b:5,w:70,o:0,bt:'pace',f:48},{n:'Suyash Sharma',r:'BOWL',b:5,w:68,o:0,bt:'spin',f:55},{n:'Yash Dayal',r:'BOWL',b:8,w:76,o:0,bt:'pace',f:50},{n:'Mangesh Yadav',r:'BOWL',b:5,w:62,o:0,bt:'pace',f:45},{n:'Jacob Duffy',r:'BOWL',b:5,w:68,o:1,bt:'pace',f:50},{n:'Nuwan Thushara',r:'BOWL',b:5,w:72,o:1,bt:'pace',f:48},{n:'Vicky Ostwal',r:'BOWL',b:5,w:60,o:0,bt:'spin',f:55},{n:'Abhinandan Singh',r:'BOWL',b:5,w:52,o:0,bt:'pace',f:48}],
SRH:[{n:'Travis Head',r:'BAT',b:88,w:25,o:1,bt:'medium',f:72},{n:'Aniket Verma',r:'BAT',b:55,w:5,o:0,bt:'medium',f:65},{n:'R Smaran',r:'BAT',b:52,w:5,o:0,bt:'medium',f:62},{n:'Heinrich Klaasen',r:'WK',b:86,w:5,o:1,bt:'medium',f:80},{n:'Ishan Kishan',r:'WK',b:78,w:5,o:0,bt:'medium',f:76},{n:'Salil Arora',r:'BAT',b:50,w:5,o:0,bt:'medium',f:60},{n:'Liam Livingstone',r:'AR',b:80,w:48,o:1,bt:'spin',f:70},{n:'Abhishek Sharma',r:'AR',b:78,w:42,o:0,bt:'spin',f:72},{n:'Nitish Kumar Reddy',r:'AR',b:72,w:58,o:0,bt:'pace',f:70},{n:'Brydon Carse',r:'AR',b:35,w:72,o:1,bt:'pace',f:55},{n:'Kamindu Mendis',r:'AR',b:72,w:55,o:1,bt:'spin',f:68},{n:'Jack Edwards',r:'AR',b:55,w:52,o:1,bt:'pace',f:62},{n:'Pat Cummins',r:'BOWL',b:30,w:88,o:1,bt:'pace',f:65},{n:'Harshal Patel',r:'BOWL',b:20,w:76,o:0,bt:'pace',f:58},{n:'Harsh Dubey',r:'BOWL',b:5,w:58,o:0,bt:'spin',f:55},{n:'Shivang Kumar',r:'BOWL',b:5,w:50,o:0,bt:'pace',f:48},{n:'Krains Fuletra',r:'BOWL',b:5,w:48,o:0,bt:'pace',f:45},{n:'Zeeshan Ansari',r:'BOWL',b:5,w:55,o:0,bt:'spin',f:52},{n:'Amit Kumar',r:'BOWL',b:5,w:52,o:0,bt:'pace',f:48},{n:'Eshan Malinga',r:'BOWL',b:5,w:55,o:0,bt:'pace',f:50},{n:'Jaydev Unadkat',r:'BOWL',b:10,w:68,o:0,bt:'pace',f:52},{n:'Shivam Mavi',r:'BOWL',b:5,w:70,o:0,bt:'pace',f:50},{n:'Onkar Tarmale',r:'BOWL',b:5,w:48,o:0,bt:'pace',f:45},{n:'Sakib Hussain',r:'BOWL',b:5,w:50,o:0,bt:'spin',f:50},{n:'Praful Hinge',r:'BOWL',b:5,w:48,o:0,bt:'pace',f:45}]
};

// Batting positions
const POS={
// CSK
'Ruturaj Gaikwad':1,'Sanju Samson':2,'Dewald Brevis':3,'Sarfaraz Khan':4,'Shivam Dube':5,'MS Dhoni':7,'Ayush Mhatre':1,'Matthew Short':3,'Kartik Sharma':6,'Urvil Patel':6,'Jamie Overton':8,'Anshul Kamboj':8,'Ramakrishna Ghosh':8,'Prashant Veer':8,'Aman Khan':8,'Zak Foulkes':9,'Khaleel Ahmed':10,'Noor Ahmad':10,'Mukesh Choudhary':11,'Nathan Ellis':11,'Shreyas Gopal':9,'Gurjapneet Singh':11,'Akeal Hosein':9,'Matt Henry':11,'Rahul Chahar':10,
// DC
'KL Rahul':1,'Pathum Nissanka':2,'Ben Duckett':1,'Prithvi Shaw':1,'Karun Nair':3,'David Miller':5,'Tristan Stubbs':6,'Abishek Porel':2,'Sahil Parakh':4,'Axar Patel':7,'Nitish Rana':4,'Sameer Rizvi':5,'Ashutosh Sharma':6,'Vipraj Nigam':8,'Ajay Mandal':8,'Tripurana Vijay':8,'Madhav Tiwari':7,'Auqib Nabi Dar':9,'Mitchell Starc':10,'T. Natarajan':11,'Mukesh Kumar':11,'Dushmantha Chameera':11,'Kuldeep Yadav':9,'Kyle Jamieson':9,'Lungi Ngidi':11,
// GT
'Shubman Gill':1,'Sai Sudharsan':2,'Jos Buttler':1,'Glenn Phillips':4,'Shahrukh Khan':6,'Tom Banton':2,'Anuj Rawat':3,'Kumar Kushagra':5,'Rahul Tewatia':6,'Rashid Khan':8,'Washington Sundar':7,'Jason Holder':8,'Manav Suthar':9,'Nishant Sindhu':8,'Jayant Yadav':8,'Ashok Sharma':7,'Kagiso Rabada':10,'Mohammed Siraj':11,'Prasidh Krishna':11,'Sai Kishore':9,'Gurnoor Brar':9,'Ishant Sharma':11,'Arshad Khan':11,'Luke Wood':11,'Prithvi Raj Yarra':11,
// KKR
'Finn Allen':1,'Sunil Narine':1,'Ajinkya Rahane':2,'Rahul Tripathi':3,'Rinku Singh':5,'Manish Pandey':3,'Rovman Powell':6,'Cameron Green':4,'Rachin Ravindra':3,'Tim Seifert':2,'Angkrish Raghuvanshi':3,'Ramandeep Singh':7,'Tejasvi Singh':5,'Luvnith Sisodia':5,'Anukul Roy':8,'Daksh Kamra':8,'Sarthak Ranjan':8,'Prashant Solanki':8,'Varun Chakravarthy':9,'Akash Deep':11,'Harshit Rana':10,'Kartik Tyagi':11,'Matheesha Pathirana':11,'Umran Malik':11,'Vaibhav Arora':11,
// LSG
'Rishabh Pant':2,'Nicholas Pooran':4,'Josh Inglis':2,'Abdul Samad':5,'Ayush Badoni':4,'Aiden Markram':3,'Matthew Breetzke':2,'Himmat Singh':5,'Akshat Raghuwanshi':6,'Mitchell Marsh':3,'Wanindu Hasaranga':8,'Shahbaz Ahmed':7,'Arshin Kulkarni':6,'Digvesh Rathi':9,'Mukul Choudhary':9,'M. Siddharth':9,'Akash Singh':11,'Avesh Khan':10,'Mohammed Shami':10,'Mohsin Khan':11,'Anrich Nortje':11,'Prince Yadav':11,'Arjun Tendulkar':10,'Mayank Yadav':11,'Naman Tiwari':11,
// MI
'Rohit Sharma':1,'Suryakumar Yadav':3,'Quinton de Kock':1,'Tilak Varma':3,'Hardik Pandya':5,'Will Jacks':2,'Ryan Rickelton':2,'Sherfane Rutherford':6,'Robin Minz':4,'Naman Dhir':4,'Mitchell Santner':7,'Shardul Thakur':8,'Corbin Bosch':8,'Raj Bawa':7,'Danish Malewar':3,'Mayank Rawat':5,'Jasprit Bumrah':11,'Trent Boult':11,'Deepak Chahar':9,'AM Ghazanfar':10,'Atharva Ankolekar':9,'Mayank Markande':10,'Raghu Sharma':11,'Ashwani Kumar':11,'Mohammed Izhar':11,
// PBKS
'Shreyas Iyer':3,'Marcus Stoinis':4,'Mitchell Owen':1,'Prabhsimran Singh':1,'Shashank Singh':6,'Musheer Khan':3,'Nehal Wadhera':5,'Cooper Connolly':5,'Harnoor Singh':2,'Priyansh Arya':4,'Vishnu Vinod':6,'Azmatullah Omarzai':7,'Marco Jansen':8,'Harpreet Brar':8,'Suryansh Shedge':7,'Pyla Avinash':5,'Ben Dwarshuis':9,'Pravin Dubey':9,'Yuzvendra Chahal':10,'Arshdeep Singh':11,'Lockie Ferguson':11,'Vijaykumar Vyshak':11,'Vishal Nishad':11,'Xavier Bartlett':11,'Yash Thakur':11,
// RR
'Yashasvi Jaiswal':1,'Vaibhav Suryavanshi':1,'Shimron Hetmyer':5,'Riyan Parag':4,'Dhruv Jurel':3,'Sam Curran':7,'Ravindra Jadeja':6,'Shubham Dubey':4,'Lhuan-dre Pretorius':5,'Donovan Ferreira':6,'Ravi Singh':5,'Yudhvir Singh':7,'Aman Rao':8,'Brijesh Sharma':8,'Jofra Archer':10,'Ravi Bishnoi':9,'Sandeep Sharma':10,'Tushar Deshpande':11,'Nandre Burger':11,'Kwena Maphaka':11,'Adam Milne':11,'Sushant Mishra':10,'Kuldeep Sen':11,'Yash Raj Punja':10,'Vignesh Puthur':10,
// RCB
'Virat Kohli':1,'Phil Salt':1,'Rajat Patidar':3,'Tim David':5,'Devdutt Padikkal':2,'Jacob Bethell':3,'Jitesh Sharma':6,'Jordan Cox':4,'Venkatesh Iyer':4,'Krunal Pandya':7,'Romario Shepherd':8,'Swapnil Singh':8,'Satwik Deswal':8,'Kanishk Chouhan':9,'Vihaan Malhotra':8,'Bhuvneshwar Kumar':9,'Josh Hazlewood':10,'Rasikh Salam':11,'Suyash Sharma':10,'Yash Dayal':11,'Mangesh Yadav':11,'Jacob Duffy':11,'Nuwan Thushara':11,'Vicky Ostwal':10,'Abhinandan Singh':11,
// SRH
'Travis Head':1,'Abhishek Sharma':1,'Heinrich Klaasen':4,'Ishan Kishan':2,'Liam Livingstone':5,'Nitish Kumar Reddy':6,'Kamindu Mendis':4,'Brydon Carse':8,'Jack Edwards':7,'Aniket Verma':3,'R Smaran':3,'Salil Arora':5,'Pat Cummins':8,'Harshal Patel':9,'Jaydev Unadkat':10,'Shivam Mavi':11,'Harsh Dubey':10,'Zeeshan Ansari':10,'Amit Kumar':11,'Eshan Malinga':11,'Shivang Kumar':11,'Krains Fuletra':11,'Onkar Tarmale':11,'Sakib Hussain':11,'Praful Hinge':11
};
// Commentary templates
const COM={dot:['Defended solidly.','Played and missed!','Good length, no run.','Beaten outside off!','Tight line, dot ball.','Left alone outside off.','Blocks it back.','Pushed to mid-on, no run.'],single:['Pushed into the gap for one.','Quick single taken.','Nudged to leg for a run.','Worked to mid-wicket, one run.','Dabbed to third man, single.'],double:['Driven through the gap, two!','Good running, two.','Placed wide of mid-off, two.'],triple:['Excellent running! Three taken.','Misfield! They scamper three.'],four:['FOUR! Driven beautifully through covers!','FOUR! Pulled away to the boundary!','FOUR! Slashed past point!','FOUR! Flicked off the pads!','FOUR! Crunched through extra cover!','FOUR! Cut hard, races to the fence!','FOUR! Swept fine, boundary!'],six:['SIX! Launched into the stands!','SIX! Massive! Over long-on!','SIX! Scooped over fine leg!','SIX! Smashed straight down the ground!','SIX! What a hit! Top tier!','SIX! Deposited over cow corner!'],wicket:['OUT! Caught at mid-off!','OUT! Bowled! Stumps destroyed!','OUT! Caught behind!','OUT! LBW, plumb!','OUT! Caught at deep mid-wicket!','OUT! Edged and taken at slip!','OUT! Spectacular catch!','OUT! Run out by a direct hit!','OUT! Bowled through the gate!','OUT! Stumped!'],wide:['Wide ball, down the leg side.','Called wide, too far outside off.'],noball:['No ball! Overstepping!','Free hit coming up!']};

// Layer 1 context-aware commentary templates
const COM2={
dot:[
  {text:'Defended solidly back down the pitch.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Played and missed! That nipped away late.',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'Good length delivery, pushed to mid-on. No run.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Beaten outside off stump! The edge didn\'t carry.',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'Tight line on off stump, dot ball.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Left alone outside off. Disciplined bowling.',bt:['pace'],phase:['any'],agg:[0,60]},
  {text:'Blocks it back carefully to the bowler.',bt:['any'],phase:['any'],agg:[0,50]},
  {text:'Pushed firmly to mid-on, no run.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Seams back in! Beaten on the inside edge.',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'Sharp bouncer! Ducked under it well.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Full toss jabbed back to the bowler.',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'Tossed up, played back watchfully. No run.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Floated wide of off stump, left alone.',bt:['spin'],phase:['any'],agg:[0,60]},
  {text:'Dragged back, batsman waits for it. Dot.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Grips the pitch and beats the inside edge! Lucky escape.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Testing line outside off stump, no shot played.',bt:['any'],phase:['mid'],agg:[0,60]},
  {text:'Short of a length, fended away to gully. Pressure building.',bt:['pace'],phase:['mid'],agg:[0,100]},
  {text:'Dot ball in the powerplay. The field is up!',bt:['any'],phase:['pp'],agg:[0,100]},
  {text:'Screwed up the yorker attempt, full ball blocked at the crease.',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'Defended firmly under pressure. That dot is gold right now.',bt:['any'],phase:['death'],agg:[0,60]}
],
single:[
  {text:'Pushed into the gap for one.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Quick single taken, sharp running between the wickets.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Nudged to leg for a comfortable run.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Worked to mid-wicket, one run.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Dabbed to third man, single taken.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Glanced to fine leg, they scamper a single.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Swept to square leg, quick single.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Flicked to mid-wicket, rotates strike.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Guided to third man, easy one.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Dropped into the covers, the fielder fumbles! Single taken.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Tucked behind square, single to keep the scoreboard ticking.',bt:['any'],phase:['mid'],agg:[0,60]},
  {text:'Intelligent cricket, milks a single through mid-on.',bt:['spin'],phase:['mid'],agg:[0,50]},
  {text:'Clipped off the pads, good running, one taken.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Smart placement to extra cover, easy single.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Squeezed through gully for a cheeky single.',bt:['pace'],phase:['any'],agg:[30,100]}
],
double:[
  {text:'Driven through the gap, good running, two runs!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Good running! They turn for two.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Placed wide of mid-off, two taken.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Hit to long-on, the fielder is slow to react! Two!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Swept to deep fine leg, comfortable two.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Driven through cover point, they push for two!',bt:['any'],phase:['any'],agg:[30,100]},
  {text:'Turned to mid-wicket, excellent running for two.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Clipped to deep mid-wicket, two runs.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Punched down the ground, they sprint back for two!',bt:['pace'],phase:['death'],agg:[30,100]},
  {text:'Reverse swept to the fielder on the boundary, two runs.',bt:['spin'],phase:['mid'],agg:[40,100]},
  {text:'Inside edge down to fine leg, two lucky runs.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Flicked hard to deep mid-on, scramble two.',bt:['any'],phase:['any'],agg:[0,100]}
],
triple:[
  {text:'Excellent running! Three taken as the fielder misfields.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Misfield in the deep! They scamper three with great awareness.',bt:['any'],phase:['any'],agg:[0,100]}
],
four:[
  {text:'FOUR! Driven beautifully through the covers!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'FOUR! Pulled away to the square leg boundary!',bt:['pace'],phase:['any'],agg:[30,100]},
  {text:'FOUR! Slashed hard, past point and away!',bt:['pace'],phase:['any'],agg:[40,100]},
  {text:'FOUR! Flicked off the pads to fine leg!',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'FOUR! Crunched through extra cover!',bt:['any'],phase:['any'],agg:[40,100]},
  {text:'FOUR! Cut hard past backward point, races to the fence!',bt:['pace'],phase:['any'],agg:[30,100]},
  {text:'FOUR! Swept fine, timing is perfect!',bt:['spin'],phase:['any'],agg:[30,100]},
  {text:'FOUR! Driven down the ground, hits the rope!',bt:['any'],phase:['pp'],agg:[0,100]},
  {text:'FOUR! Glanced off the pads past the keeper!',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'FOUR! Lofted over mid-off, one bounce and over the rope!',bt:['spin'],phase:['mid'],agg:[40,100]},
  {text:'FOUR! Reverse swept, races through the off side!',bt:['spin'],phase:['mid'],agg:[50,100]},
  {text:'FOUR! Yorker dug out and driven straight for four!',bt:['pace'],phase:['death'],agg:[30,100]},
  {text:'FOUR! Short and pulled! Over mid-wicket and to the fence!',bt:['pace'],phase:['death'],agg:[40,100]},
  {text:'FOUR! Whipped off middle stump through mid-wicket!',bt:['any'],phase:['any'],agg:[30,100]},
  {text:'FOUR! The short ball plan backfires, pulled to the boundary!',bt:['pace'],phase:['any'],agg:[40,100]},
  {text:'FOUR! Too full for the yorker plan, driven straight!',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'FOUR! Flighted too generously, smashed over mid-off!',bt:['spin'],phase:['any'],agg:[40,100]},
  {text:'FOUR! Width offered outside off, cut away easily!',bt:['any'],phase:['any'],agg:[0,100]}
],
six:[
  {text:'SIX! Launched into the stands! What a hit!',bt:['any'],phase:['any'],agg:[50,100]},
  {text:'SIX! Massive! Over long-on, into the second tier!',bt:['any'],phase:['any'],agg:[50,100]},
  {text:'SIX! Scooped audaciously over fine leg!',bt:['pace'],phase:['death'],agg:[60,100]},
  {text:'SIX! Smashed straight down the ground, clears the rope!',bt:['any'],phase:['any'],agg:[50,100]},
  {text:'SIX! What a hit! Goes all the way to the top tier!',bt:['any'],phase:['any'],agg:[60,100]},
  {text:'SIX! Deposited over cow corner! No chance for the fielder!',bt:['spin'],phase:['any'],agg:[50,100]},
  {text:'SIX! Pulled flat over mid-wicket, extraordinary power!',bt:['pace'],phase:['any'],agg:[50,100]},
  {text:'SIX! Swept to maximum! Clean as a whistle!',bt:['spin'],phase:['any'],agg:[40,100]},
  {text:'SIX! Down the track and lofted over long-off!',bt:['spin'],phase:['mid'],agg:[50,100]},
  {text:'SIX! Reverse-swept! Incredible shot, over third man!',bt:['spin'],phase:['any'],agg:[60,100]},
  {text:'SIX! Hooked off a short one, tremendous power!',bt:['pace'],phase:['any'],agg:[50,100]},
  {text:'SIX! Inside out over extra cover! What placement!',bt:['any'],phase:['any'],agg:[60,100]},
  {text:'SIX! Free hit hammered over long-on!',bt:['pace'],phase:['any'],agg:[50,100]},
  {text:'SIX! Walks across and scoops it over fine leg!',bt:['pace'],phase:['death'],agg:[60,100]},
  {text:'SIX! Upper cut! Over third man, tremendous!',bt:['pace'],phase:['any'],agg:[50,100]},
  {text:'SIX! Full and straight, whipped over mid-wicket!',bt:['pace'],phase:['death'],agg:[50,100]},
  {text:'SIX! Short ball plan punished! Hooked over fine leg!',bt:['pace'],phase:['any'],agg:[50,100]},
  {text:'SIX! Came down the track against the flight plan, deposited over long-on!',bt:['spin'],phase:['any'],agg:[50,100]}
],
wicket:[
  {text:'OUT! Caught at mid-off! Mistimed the drive!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'OUT! Bowled! Stumps destroyed, what a delivery!',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'OUT! Caught behind! Feathered it through to the keeper!',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'OUT! LBW! Plumb in front, no doubt about that!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'OUT! Caught at deep mid-wicket! Didn\'t get the distance!',bt:['any'],phase:['death'],agg:[50,100]},
  {text:'OUT! Edged and taken at slip! The fielder clings on!',bt:['pace','medium'],phase:['pp'],agg:[0,60]},
  {text:'OUT! Spectacular catch! Went for the big shot and holed out!',bt:['spin'],phase:['any'],agg:[50,100]},
  {text:'OUT! Run out by a direct hit! Brilliant fielding!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'OUT! Bowled through the gate! What a peach of a delivery!',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'OUT! Stumped! Came too far down the pitch!',bt:['spin'],phase:['any'],agg:[40,100]},
  {text:'OUT! Caught at long-on! Tried to go big, didn\'t connect!',bt:['spin'],phase:['death'],agg:[50,100]},
  {text:'OUT! Bowled by the yorker! Couldn\'t dig it out!',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'OUT! Caught at cover! Lofted straight to the fielder!',bt:['spin'],phase:['mid'],agg:[30,100]},
  {text:'OUT! Top edge on the pull! Skied it and taken at fine leg!',bt:['pace'],phase:['any'],agg:[40,100]},
  {text:'OUT! Bouncer does the job! Gloved it to the keeper!',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'OUT! Deceived by the flight! Stumped well outside the crease!',bt:['spin'],phase:['any'],agg:[40,100]},
  {text:'OUT! Short ball plan pays off! Top edged to fine leg!',bt:['pace'],phase:['any'],agg:[40,100]},
  {text:'OUT! Yorker plan works! Bowled trying to dig it out!',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'OUT! Flight plan pays dividends! Stumped charging down!',bt:['spin'],phase:['any'],agg:[40,100]},
  {text:'OUT! The outside-off line gets the edge! Caught behind!',bt:['pace','medium'],phase:['any'],agg:[0,70]}
],
wide:[
  {text:'Wide ball, way down the leg side.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Called wide, too far outside off stump.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Wide! Attempted yorker goes down leg.',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'Wide! Slower ball slides down leg, called by the umpire.',bt:['pace','medium'],phase:['any'],agg:[0,100]},
  {text:'Wide called! Drifted too far outside off.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'Wide! Fired too fast and too wide, expensive.',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'Wide! Strays down the leg side, extra run.',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'Wide called! Tries to go around the wicket and misses badly.',bt:['spin'],phase:['mid'],agg:[0,100]}
],
noball:[
  {text:'No ball! Overstepping the crease, free hit coming!',bt:['any'],phase:['any'],agg:[0,100]},
  {text:'No ball! Foot well over the line, free hit awarded!',bt:['pace'],phase:['any'],agg:[0,100]},
  {text:'No ball called! Expensive mistake from the bowler.',bt:['any'],phase:['death'],agg:[0,100]},
  {text:'No ball! Spinner oversteps, free hit for the batsman.',bt:['spin'],phase:['any'],agg:[0,100]},
  {text:'No ball! The third umpire confirms overstepping. Free hit!',bt:['pace'],phase:['death'],agg:[0,100]},
  {text:'No ball! That will hurt the bowling side, free hit on offer.',bt:['any'],phase:['any'],agg:[0,100]}
]
};

// Default captains
const DEF_CAPS={CSK:'Ruturaj Gaikwad',DC:'KL Rahul',GT:'Shubman Gill',KKR:'Ajinkya Rahane',LSG:'Rishabh Pant',MI:'Rohit Sharma',PBKS:'Shreyas Iyer',RR:'Yashasvi Jaiswal',RCB:'Virat Kohli',SRH:'Pat Cummins'};

// ============================================================
// VENUES — real-world IPL ground fingerprints. Each home team
// plays at one venue. Driven by soil, climate, ground size, and
// dew. Read by genPitch() and simBall() in engine.js.
//
//   pitchDist : weighted dist over pitch types {batting, balanced,
//               seaming, spinning}. Sums to 1.0.
//   size      : relative ground "size" — smaller number = smaller
//               ground = bigger boundary factor (computed 1/size).
//   dewP      : probability dew develops in inn 2.
//   altitude  : extra six multiplier (Bangalore's 920m thin air).
//   parRange  : real-world 1st-innings par. Used by QA to validate.
// ============================================================
const VENUES = {
  wankhede:    { home:'MI',   short:'Wankhede',       soil:'red',    size:0.92, dewP:0.70, altitude:0,    parRange:[170,185] },
  chepauk:     { home:'CSK',  short:'Chepauk',        soil:'black',  size:1.05, dewP:0.20, altitude:0,    parRange:[145,160] },
  chinnaswamy: { home:'RCB',  short:'Chinnaswamy',    soil:'red',    size:0.85, dewP:0.55, altitude:0.05, parRange:[180,200] },
  eden:        { home:'KKR',  short:'Eden Gardens',   soil:'clay',   size:1.05, dewP:0.70, altitude:0,    parRange:[160,175] },
  arun:        { home:'DC',   short:'Arun Jaitley',   soil:'black',  size:1.00, dewP:0.40, altitude:0,    parRange:[155,175] },
  modi:        { home:'GT',   short:'Modi Stadium',   soil:'mixed',  size:1.10, dewP:0.40, altitude:0,    parRange:[150,170] },
  uppal:       { home:'SRH',  short:'Uppal',          soil:'black',  size:0.97, dewP:0.55, altitude:0,    parRange:[165,180] },
  ekana:       { home:'LSG',  short:'Ekana',          soil:'hybrid', size:1.10, dewP:0.25, altitude:0,    parRange:[140,155] },
  mohali:      { home:'PBKS', short:'PCA Mohali',     soil:'clay',   size:1.00, dewP:0.45, altitude:0,    parRange:[160,178] },
  sawai:       { home:'RR',   short:'Sawai Mansingh', soil:'red',    size:0.95, dewP:0.40, altitude:0,    parRange:[160,180] },
};

const VENUE_PITCH_DIST = {
  wankhede:    { batting:0.70, balanced:0.25, seaming:0.05, spinning:0.00 },
  chepauk:     { batting:0.05, balanced:0.25, seaming:0.00, spinning:0.70 },
  chinnaswamy: { batting:0.80, balanced:0.15, seaming:0.05, spinning:0.00 },
  eden:        { batting:0.15, balanced:0.55, seaming:0.05, spinning:0.25 },
  arun:        { batting:0.20, balanced:0.60, seaming:0.05, spinning:0.15 },
  modi:        { batting:0.30, balanced:0.50, seaming:0.20, spinning:0.00 },
  uppal:       { batting:0.65, balanced:0.25, seaming:0.00, spinning:0.10 },
  ekana:       { batting:0.05, balanced:0.20, seaming:0.00, spinning:0.75 },
  mohali:      { batting:0.25, balanced:0.55, seaming:0.20, spinning:0.00 },
  sawai:       { batting:0.65, balanced:0.30, seaming:0.05, spinning:0.00 },
};

// Reverse lookup: home team → venue key
const HOME_VENUE = (function(){
  const m = {};
  for (const k in VENUES) m[VENUES[k].home] = k;
  return m;
})();

// ============================================================
// IPL GROUPS — drive the schedule generator. Each team plays:
//   • the other 4 in its own group: home + away (8 matches)
//   • its cross-group rival (paired by index): home + away (2)
//   • each of the other 4 cross-group teams: 1 match (4)
//   Total per team: 14 league matches.
// Total league matches = 70. With Q1/EL/Q2/F = 74 (real IPL).
// Rivals are matched by INDEX: A[i] is rivals with B[i].
// Order chosen so CSK ↔ MI lands as the marquee rival.
// ============================================================
const IPL_GROUPS = {
  A: ['CSK', 'KKR', 'RCB', 'RR',  'SRH'],
  B: ['MI',  'GT',  'DC',  'PBKS','LSG'],
};
