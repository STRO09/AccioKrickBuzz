what tables I need ?
users, teams, players, matches, scoreboard, predictions, fanchat, not sure ( ai chat, ai commentary)

matchService -> start the match and trigger the simulation ->
ballSimulationService -> the match id demo will always be running every 3 seconds except a real matches seconds can be decided in backend with a number or a range
-> first innings done -> matchService update the match
cron job for innings break -> triggers the second innings ->
ballSimulation -> second innings done update the match -> matchService
simulate result of the ball and do not return until you commit it
dot, no ball, wide ball, wicket (types), 1,2,3,4,5,6,

auth for admin and feed
seed an admin
