// Each line: question | right answer | three wrong answers. Kept to facts that don't change.
const read = (text) => text.trim().split('\n').map((line) => line.split('|').map((s) => s.trim()));

export const TOPICS = {
  India: read(`
In which city is the Charminar? | Hyderabad | Lucknow | Bhopal | Jaipur
Which is the longest river of peninsular India? | Godavari | Krishna | Kaveri | Narmada
Who wrote India's national anthem? | Rabindranath Tagore | Bankim Chandra Chatterjee | Sarojini Naidu | Subramania Bharati
In which state is the Konark Sun Temple? | Odisha | Gujarat | Karnataka | Andhra Pradesh
How many spokes does the Ashoka Chakra on the Indian flag have? | 24 | 20 | 28 | 32
Which city is known as the Pink City? | Jaipur | Jodhpur | Udaipur | Agra
In which year did India become a republic? | 1950 | 1947 | 1949 | 1952
Who was India's first woman prime minister? | Indira Gandhi | Pratibha Patil | Sarojini Naidu | Sucheta Kripalani
Kathakali is a classical dance from which state? | Kerala | Tamil Nadu | Manipur | Odisha
Which Indian state has the longest coastline on the mainland? | Gujarat | Tamil Nadu | Kerala | Maharashtra
Who led the Dandi Salt March in 1930? | Mahatma Gandhi | Jawaharlal Nehru | Subhas Chandra Bose | Vallabhbhai Patel
Which animal is on top of the national emblem of India? | Lion | Tiger | Elephant | Bull
Bihu is a festival of which state? | Assam | Punjab | Bihar | Nagaland
In which city is the Gateway of India? | Mumbai | Delhi | Chennai | Kochi
What is India's national aquatic animal? | Ganges river dolphin | Olive ridley turtle | Gharial | Blue whale
Who was the first Indian to travel to space? | Rakesh Sharma | Kalpana Chawla | Vikram Sarabhai | Sunita Williams
Madurai's famous temple is dedicated to which goddess? | Meenakshi | Kamakshi | Vaishno Devi | Chamundeshwari
What was the old name of Chennai? | Madras | Calicut | Pondicherry | Mysore
Which Mughal emperor built the Taj Mahal? | Shah Jahan | Akbar | Humayun | Aurangzeb
Which fruit is the national fruit of India? | Mango | Banana | Jackfruit | Guava`),
  Science: read(`
Which planet is the largest in the solar system? | Jupiter | Saturn | Neptune | Earth
What is the chemical symbol for gold? | Au | Ag | Gd | Go
How many bones does an adult human usually have? | 206 | 186 | 226 | 306
Which gas do plants take in to make food? | Carbon dioxide | Oxygen | Nitrogen | Hydrogen
What is the hardest natural substance? | Diamond | Quartz | Granite | Topaz
Which organ makes insulin? | Pancreas | Liver | Kidney | Spleen
What does DNA carry? | Genetic information | Oxygen | Electric signals | Digestive juices
How many hearts does an octopus have? | Three | One | Two | Eight
Which planet spins on its side? | Uranus | Mars | Venus | Mercury
What is the most common gas in Earth's air? | Nitrogen | Oxygen | Carbon dioxide | Argon
What is the largest organ of the human body? | Skin | Liver | Brain | Lungs
Which vitamin does skin make in sunlight? | Vitamin D | Vitamin C | Vitamin A | Vitamin K
At what temperature are Celsius and Fahrenheit equal? | -40 | 0 | -32 | 100
Which scientist is known for the three laws of motion? | Isaac Newton | Albert Einstein | Galileo Galilei | Nikola Tesla
What is the fastest land animal? | Cheetah | Lion | Pronghorn | Greyhound
Which metal is liquid at room temperature? | Mercury | Lead | Tin | Zinc
What do you call an animal that eats only plants? | Herbivore | Carnivore | Omnivore | Insectivore
Which blood cells help fight infection? | White blood cells | Red blood cells | Platelets | Nerve cells
About how long does sunlight take to reach Earth? | 8 minutes | 8 seconds | 1 hour | 1 day
Which is the only mammal that can truly fly? | Bat | Flying squirrel | Sugar glider | Colugo`),
  World: read(`
What is the capital of Australia? | Canberra | Sydney | Melbourne | Perth
Which is the largest ocean? | Pacific | Atlantic | Indian | Arctic
In which country is Machu Picchu? | Peru | Mexico | Chile | Bolivia
Which is the smallest country in the world by area? | Vatican City | Monaco | San Marino | Maldives
Which two continents does the city of Istanbul sit on? | Europe and Asia | Asia and Africa | Europe and Africa | Asia and Oceania
What is the currency of Japan? | Yen | Won | Yuan | Ringgit
Which desert covers much of northern Africa? | Sahara | Gobi | Kalahari | Atacama
What is the capital of Canada? | Ottawa | Toronto | Vancouver | Montreal
In which country would you find the city of Petra? | Jordan | Egypt | Syria | Turkey
Which country gave the Statue of Liberty to the United States? | France | United Kingdom | Spain | Italy
Which is the highest mountain above sea level? | Mount Everest | K2 | Kangchenjunga | Kilimanjaro
Which country is shaped like a boot? | Italy | Greece | Portugal | Croatia
What is the main language of Brazil? | Portuguese | Spanish | French | Italian
In which country did the ancient Olympic Games begin? | Greece | Italy | Egypt | Turkey
Which canal joins the Mediterranean Sea and the Red Sea? | Suez Canal | Panama Canal | Kiel Canal | Corinth Canal
Which country is the wild home of kangaroos? | Australia | South Africa | Argentina | New Zealand
In which year did the Berlin Wall fall? | 1989 | 1979 | 1991 | 1985
Which sea has water so salty that people float easily? | Dead Sea | Black Sea | Caspian Sea | Baltic Sea
What is the capital of the Maldives? | Malé | Colombo | Victoria | Port Louis
Which country has a maple leaf on its flag? | Canada | Denmark | Switzerland | Austria`),
  'Films and music': read(`
Who directed the film Sholay? | Ramesh Sippy | Yash Chopra | Manmohan Desai | Raj Kapoor
Which composer won two Oscars for Slumdog Millionaire? | A. R. Rahman | Ilaiyaraaja | M. M. Keeravani | Pritam
Which song from RRR won an Oscar? | Naatu Naatu | Dosti | Komuram Bheemudo | Etthara Jenda
In 3 Idiots, what is Rancho's real name? | Phunsukh Wangdu | Chatur Ramalingam | Farhan Qureshi | Raju Rastogi
Who played Mogambo in Mr. India? | Amrish Puri | Amjad Khan | Pran | Danny Denzongpa
In The Lion King, who is Simba's father? | Mufasa | Scar | Rafiki | Zazu
What kind of fish is Nemo? | Clownfish | Goldfish | Angelfish | Blue tang
Who directed Titanic? | James Cameron | Steven Spielberg | Ridley Scott | Peter Jackson
Which instrument did Ravi Shankar play? | Sitar | Sarod | Tabla | Santoor
Which instrument did Zakir Hussain play? | Tabla | Mridangam | Flute | Sarangi
How many strings does a standard guitar have? | Six | Four | Five | Eight
What is the name of Harry Potter's owl? | Hedwig | Errol | Scabbers | Fawkes
Who sang Thriller? | Michael Jackson | Prince | Stevie Wonder | Elvis Presley
Which city were The Beatles from? | Liverpool | London | Manchester | Glasgow
Why did Kattappa kill Baahubali? | He was ordered to by Sivagami | He wanted the throne | It was an accident | Bhallaladeva paid him
What is the name of the cowboy in Toy Story? | Woody | Buzz | Rex | Jessie
Which film has the villain Gabbar Singh? | Sholay | Deewaar | Don | Zanjeer
Which superhero's home is Wakanda? | Black Panther | Iron Man | Thor | Ant-Man
Which fruit did Snow White bite? | Apple | Pear | Peach | Plum
In which film does Aamir Khan's character train his daughters to wrestle? | Dangal | Lagaan | Sultan | Ghajini`),
  Sport: read(`
How many players does a cricket team have on the field? | 11 | 10 | 9 | 12
In which year did India first win the men's Cricket World Cup? | 1983 | 1975 | 1987 | 2011
Who won India's first individual Olympic gold medal? | Abhinav Bindra | Neeraj Chopra | Leander Paes | Sushil Kumar
Which sport is P. V. Sindhu known for? | Badminton | Tennis | Table tennis | Squash
What does Neeraj Chopra throw? | Javelin | Discus | Hammer | Shot put
Who was India's first chess grandmaster? | Viswanathan Anand | Koneru Humpy | Pentala Harikrishna | Dibyendu Barua
How many rings are on the Olympic flag? | Five | Four | Six | Seven
In which sport would you see a slam dunk? | Basketball | Volleyball | Handball | Tennis
How long is a marathon, to the nearest kilometre? | 42 km | 40 km | 45 km | 50 km
Which country hosted the men's football World Cup in 2010? | South Africa | Brazil | Germany | Russia
In ten-pin bowling, what is knocking down all ten pins with the first ball called? | Strike | Spare | Ace | Birdie
Which Grand Slam is played on clay? | French Open | Wimbledon | US Open | Australian Open
How many international centuries did Sachin Tendulkar score? | 100 | 75 | 89 | 120
How many points is a try worth in rugby union? | Five | Three | Seven | Six
Which sport uses the words love, deuce and advantage? | Tennis | Badminton | Golf | Fencing
In kabaddi, what must a raider keep saying? | Kabaddi | Jai | Raid | Chal
Which boxer was born Cassius Clay? | Muhammad Ali | Mike Tyson | Joe Frazier | George Foreman
Who is known as the Flying Sikh? | Milkha Singh | Dhyan Chand | Balbir Singh | Fauja Singh
Which piece in chess can only move diagonally? | Bishop | Rook | Knight | King
What colour card sends a footballer off? | Red | Yellow | Blue | Black`),
};
