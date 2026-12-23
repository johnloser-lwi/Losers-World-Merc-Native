// The new campaign uses V6 event names, with one enemy list per wave.
// Health is the V6 enemy health multiplier. The court follows Alien Ship.
LWM.chapters = [
  {
    // V6 EasyMission.txt, moved from the castle to the forest.
    id:'prologue', prologue:true, name:'Zombie Night', scene:'forest', health:1, art:'Zombie',
    intro:'Someone stole your power cell. The tracker points down the old forest road, and eight zombies stand between you and the castle. Clear a path to the gates.',
    outro:'The last zombie hits the dirt. Through the trees, you spot a knight in rusted armor. Your power cell is glowing in the middle of his shield.',
    waves:[Array(8).fill('zombie')]
  },
  {
    id:'knights', name:'The Knights', scene:'castle', health:0.5, art:'ZombieKnight',
    intro:'A dead knight just walked through the castle gates wearing your missing power cell. Get past his guard and take it back.',
    outro:'The cell is hollow. Something chewed through the casing from the inside. A trail of green slime leads under the drawbridge.',
    waves:[
      ['zombie','zombie','zombie','zombie','zombie'],
      ['zombieSoldier','zombieSoldier','zombieSoldier','zombieHammer'],
      ['zombieKnight']
    ]
  },
  {
    id:'insects', name:'The Hive', scene:'cave', health:0.6, art:'Queen',
    intro:'The swarm has been feeding on power cells. Follow the broken casings to the nest and bring down the Queen.',
    outro:'Every egg has the same serial number. So does the freight elevator behind the nest. It’s still running.',
    waves:[['scorpion','scorpion','scorpion'],['mantis','scorpion','mantis'],['queen']]
  },
  {
    id:'labs', name:'The Labs', scene:'lab', health:0.7, art:'Frankenstein',
    intro:'Frankenstein is growing soldiers for an off-world buyer. Stop the next shipment before it reaches the launch bay.',
    outro:'The last crate is already in orbit. The manifest lists a single item, a perfect copy of the Mercenary.',
    waves:[['bioMonkey','bioMonkey','bioMonkey','bioMonkey'],['bioFighter','bioFighter','bioMonkey'],['frankenstein']]
  },
  {
    id:'aliens', name:'Alien Ship', scene:'space', health:0.8, art:'AlienFighter',
    intro:'The aliens have your power cell and a copy of the Merc to guard it. Fight through the crew and shut down the double.',
    outro:'With the cell back in your gauntlet, you cut the ship’s engines and catch the last ride home. There’s a handball in your seat. Three names are scrawled on it.',
    waves:[['alienFighter','alienFighter','alienFighter'],['alienFighter','alienFighter','alienFighter','alienFighter'],['mercenary']]
  },
  {
    id:'gods', name:'Three Gods', scene:'court', health:1, art:'James', secret:true,
    intro:'John, James and Brant have booked the court. They get three balls. You get a power gauntlet. Last one standing wins.',
    outro:'Three down. The scoreboard is wrecked. You pocket the match ball, leave the repair bill with the gods and head home.',
    waves:[['john','james','brant']]
  }
];
