// Short words with easy clues: word, clue.
export const WORDS = `CAT, It says meow
DOG, It wags its tail when it’s happy
SUN, It rises in the east
MOON, It lights up the night sky
STAR, It twinkles at night
RAIN, It falls during the monsoon
MILK, A cow gives us this
TEA, The drink called chai
COFFEE, Filter ___ is a South Indian favourite
MANGO, The king of fruits
BANANA, A yellow fruit that monkeys love
APPLE, One a day keeps the doctor away
LEMON, A sour yellow fruit
ORANGE, Both a fruit and a colour
ONION, Cutting this makes you cry
CARROT, An orange vegetable that rabbits like
POTATO, Chips are made from this
RICE, Biryani is made with this grain
BREAD, You toast slices of this
EGG, A hen lays one
CAKE, You cut this on your birthday
SALT, White, and makes food less bland
SUGAR, It makes tea sweet
TIGER, India’s national animal
LION, The king of the jungle
ELEPHANT, The largest animal on land
CAMEL, The ship of the desert
HORSE, A knight rides one
RABBIT, It hops and has long ears
PARROT, A green bird that can talk
PEACOCK, India’s national bird
OWL, A bird that is awake at night
SNAKE, It has no legs and it hisses
FISH, It breathes underwater
ANT, A tiny insect that walks in a line
BEE, It makes honey
SPIDER, It spins a web
COW, It says moo
GOAT, An animal that eats almost anything and says baa
CHAIR, You sit on it
TABLE, You eat dinner at it
DOOR, You knock on it
WINDOW, You look outside through it
KEY, It opens a lock
CLOCK, It has hands but no arms
LAMP, It lights up a room
BED, You sleep on it
PILLOW, You rest your head on it
SPOON, You eat soup with it
PLATE, Food is served on it
KNIFE, It cuts vegetables
BOOK, It has pages
PENCIL, You write with it and can rub it out
PAPER, It is made from trees
SCHOOL, Children learn here
TEACHER, Someone who works in a classroom
DOCTOR, You see one when you’re ill
TRAIN, It runs on rails
BUS, It stops at every stop
CAR, It has four wheels and a horn
BOAT, It floats on water
PLANE, It flies to other countries
ROAD, Cars drive on it
BRIDGE, It crosses a river
RIVER, The Ganga is one
BEACH, Sand, waves and shells
MOUNTAIN, Everest is one
TREE, It has a trunk and branches
FLOWER, A rose is one
LEAF, Green, and it grows on a branch
GRASS, It covers a lawn
SNOW, It falls in Kashmir in winter
FIRE, It is hot and makes smoke
WATER, You drink this when you’re thirsty
ICE, Frozen water
RED, The colour of a stop signal
BLUE, The colour of a clear sky
GREEN, The colour of grass
YELLOW, The colour of a sunflower
BLACK, The colour of coal
WHITE, The colour of milk
HAND, It has five fingers
NOSE, You smell with it
EAR, You hear with it
EYE, You see with it
FOOT, It goes in a shoe
TOOTH, You brush it twice a day
HAIR, A barber cuts it
SHOE, It has laces
SHIRT, It has a collar and buttons
HAT, You wear it on your head
SAREE, A long cloth worn with a blouse
RING, It goes on a finger
MUSIC, You dance to it
DANCE, Bhangra is one
SONG, You sing one
DRUM, You beat it to make a rhythm
GUITAR, It has six strings
CRICKET, A game with a bat, a ball and wickets
BALL, It bounces
BAT, Virat Kohli holds one
CHESS, A game with a king and a queen
KITE, You fly it with a string
PARTY, Friends, food and music
GIFT, You unwrap it
BALLOON, It pops if you prick it
CANDLE, You blow it out on your birthday
QUEEN, The wife of a king
KING, He wears a crown
BABY, It cries and can’t walk yet
UNCLE, Your father’s brother
SISTER, Your parents’ daughter
NIGHT, The opposite of day
MONDAY, The day after Sunday
SUMMER, The hottest season
DIWALI, The festival of lights
HOLI, The festival of colours
PHONE, It rings in your pocket
CAMERA, It takes photos
UMBRELLA, You open it when it rains
SOAP, You wash your hands with it
TOWEL, You dry yourself with it
MIRROR, You see yourself in it
NURSE, Someone who looks after people in a hospital
FARMER, Someone who grows crops
PILOT, Someone who flies a plane
GHOST, It says boo
ROBOT, A machine that can act like a person
PIZZA, A round Italian dish with cheese
SAMOSA, A fried triangle with potato inside
SOUP, You drink it hot with a spoon
HONEY, Sweet, sticky and made by bees`.split('\n').map((l) => { const i = l.indexOf(','); return [l.slice(0, i), l.slice(i + 2)]; });
