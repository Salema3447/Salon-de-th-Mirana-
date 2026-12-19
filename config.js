/* =====================================================================
   CONFIGURATION DU SITE : c'est le fichier à modifier.
   Infos du salon, carte complète avec les prix, connexion Firebase.
   ===================================================================== */

/* 1) Informations du salon */
window.SALON = {
  name: "Salon de thé Mirana",
  shortName: "Mirana",

  phoneDisplay: "020 78 491 81",   // numéro affiché (celui de la carte)
  phoneLink: "+261207849181",      // même numéro, format international, sans espaces

  address: "Antsirabe, Madagascar", // ajoutez la rue ou le quartier pour que les clients vous trouvent

  // Horaires : laissez la liste vide [] pour ne rien afficher.
  // Exemple : { days: "Lundi à samedi", time: "7 h – 21 h" }
  hours: [],

  currency: "Ar",

  // Texte de la section « À propos » : un paragraphe par ligne
  about: [
    "Mirana est un salon de thé d'Antsirabe, avec une vision : favoriser les plats locaux. Petit-déjeuner à la malagasy, henomby, kitoza, vary anana, tilapia, grillades Kitonotono : la cuisine d'ici a sa place à chaque repas.",
    "Pour varier les plaisirs, la carte propose aussi des plats indiens et sri-lankais, des plats à la chinoise, des pâtes et des pizzas.",
    "Sur ce site, retrouvez toute la carte avec les prix, les nouveautés du salon et les avis des clients. Vous pouvez commander par téléphone ou directement ici."
  ],

  // Modes de commande proposés sur le site. address: true = l'adresse est demandée.
  orderModes: [
    { label: "Retrait au salon", address: false },
    { label: "Livraison", address: true }
  ],

  // Message affiché au client après l'envoi d'une commande
  confirmation: "Le salon vous appelle pour confirmer votre commande."
};

/* 2) La carte
   Chaque produit : ["Nom", prix, "description (facultatif)", { options (facultatif) }]
   - prix : un nombre (15000), ou plusieurs formats : { Tasse: 2000, Carafe: 2500 }
   - options : { available: false } affiche « Épuisé » ; { advance: true } rappelle « À commander la veille »
   Pour ajouter un produit, copiez une ligne dans la bonne section.
   Les lignes marquées « À VÉRIFIER » avaient un chiffre caché par un reflet sur la photo du menu. */
window.MENU = [
  { group: "Petit-déjeuner", sections: [
    { title: "Petit-déjeuner", items: [
      ["Jus de fruit naturel en verre", 5000],
      ["Petit-déjeuner simple", 12000, "Boisson chaude, viennoiserie ou tartine de pain beurre confiture."],
      ["Petit-déjeuner complet", 20000, "Boisson chaude, viennoiserie, tartine de pain beurre confiture, omelette, jus naturel."]
    ]},
    { title: "Petit-déjeuner malagasy", items: [
      ["Vary anana", 2500],
      ["Vary anana, 2 boulettes de viande", 3500],
      ["Vary anana, kitoza", 4500],
      ["Vary anana, saucisse", 4000],                       // À VÉRIFIER : 4 000 ou 4 500
      ["Vary anana, kitoza (poulet)", 4500],
      ["Boulette PM", 1000],                                // À VÉRIFIER : 1 000 ou 1 500
      ["Kitoza, kitoza poulet ou saucisse (portion)", 3500]
    ]},
    { title: "Nos œufs", items: [
      ["Œuf à la coque (paire)", 4000],
      ["Œuf dur (paire)", 4000],
      ["Œuf sur le plat", 5000],
      ["Omelette nature", 5000],
      ["Omelette aux fines herbes", 5500],
      ["Omelette aux oignons", 5500],
      ["Omelette aux oignons, tomates", 5500],
      ["Omelette au fromage", 6000],                        // À VÉRIFIER : 6 000 ou 5 500
      ["Omelette à la sardine", 6000],
      ["Omelette aux fruits de mer", 8000, "Sardines, crevettes."]
    ]},
    { title: "Gaufres", items: [
      ["Gaufre nature", 2500],
      ["Gaufre à la confiture", 3000],
      ["Gaufre au chocolat", 4000],                         // À VÉRIFIER : 4 000 ou 4 500
      ["Gaufre au fromage", 8000]
    ]}
  ]},

  { group: "Boissons chaudes", sections: [
    { title: "Boissons chaudes", items: [
      ["Thé", { Tasse: 2000, Carafe: 2500 }, "Sahambavy noir ou citronnelle."],
      ["Thé au citron", { Tasse: 2500, Carafe: 3000 }],
      ["Thé au lait", { Tasse: 3000, Carafe: 3500 }, "Nature ou concentré."],
      ["Thé indien", { Tasse: 4500, Carafe: 5000 }],
      ["Thé mafana", { Tasse: 5500, Carafe: 6000 }, "Gingembre, miel et citron."],   // À VÉRIFIER : carafe 6 000 ?
      ["Café noir", { Tasse: 3500, Carafe: 4000 }, "Filtre."],
      ["Café au lait", { Tasse: 4000, Carafe: 4500 }],
      ["Lait au café", { Tasse: 4500, Carafe: 5000 }],
      ["Café crème", 7000],
      ["Expresso", 6000, "Lavazza ou Segafredo."],
      ["Expresso au lait", 6500],
      ["Americano", 6000],                                   // À VÉRIFIER : 6 000 ?
      ["Americano au lait", 6500],
      ["Lait", { Tasse: 5000, Carafe: 5500 }],
      ["Chocolat chaud", { Tasse: 5500, Carafe: 6000 }],
      ["Mousse de lait", 6000],
      ["Cappuccino", 10000]
    ]}
  ]},

  { group: "Entrées et apéritifs", sections: [
    { title: "Entrées froides", items: [
      ["Salade verte mixte", 4000, "Laitue, tomate, oignon, vinaigrette ou citron."],
      ["Panaché de crudités", 5000, "Laitue, choux, carotte, concombre, œuf, tomate, oignon, vinaigrette."],
      ["Concombre à la sauce yaourt", 5000],
      ["Rondelle de tomates, sardines", 5000],
      ["Salade niçoise", 8000],
      ["Salade spéciale", 10000, "Laitue, viande de zébu, saucisse, fromage, tomate, oignon, vinaigrette."],
      ["Crevettes à la mayonnaise", 20000]
    ]},
    { title: "Entrées chaudes", items: [
      ["Gratin de pommes de terre", 8000],
      ["Gratin de macaronis", 10000],
      ["Gratin de crevettes", 20000],
      ["Camembert pané", 25000]
    ]},
    { title: "Apéritifs", items: [
      ["Mofo anana", 800, "Beignets de cresson."],
      ["Beignets créoles", 1200, "Gros piments farcis."],
      ["Boulettes, sambos ou nems (5 pièces)", 6000, "À la viande hachée."],
      ["Frites à emporter", 3000],
      ["Frites maison", 5000],
      ["Frites au fromage", 6500],
      ["Van tan frits (10 pièces)", 8000, "Raviolis ou wan tans."],
      ["Van tan à la vapeur (10 pièces)", 8000, "Raviolis ou wan tans."],
      ["Bouchons réunionnais au poulet à la vapeur (5 pièces)", 12000, "Pain ou riz."]
    ]}
  ]},

  { group: "Plats malagasy, indiens et grillades", sections: [
    { title: "Plats prestigieux malagasy", items: [
      ["Henomby ritra ou sauce", 12000, "Rougaille tomates."],
      ["Henomby / saosisy sy fangarony", 12000, "Anana, ravitoto, tsaramaso ou kabaro."],
      ["Lelanomby sauce", 15000, "Achard de carottes ou de concombre."],
      ["Henomby sy soasisy ritra", 17000, "Rougaille tomates."],
      ["Tilapia frit ou sauce", 20000, "Achard de concombre."]
    ]},
    { title: "Plats indiens et sri-lankais", items: [
      ["Khimo sauce (keema masala)", 15000, "Viande hachée assaisonnée d'un mélange d'épices chaudes, de tomates et de pommes de terre."],
      ["Akni au bœuf", 20000, "Beef akni."],
      ["Akni au poulet", 20000, "Chicken akni."],
      ["Biryani au bœuf", 25000, "Beef biryani."],
      ["Biryani au poulet", 25000, "Chicken biryani."],
      ["Lassi nature", 5000]
    ]},
    { title: "Grillades Kitonotono", items: [
      ["Entrecôte de bœuf grillé, sauce voanjo, frites", 15000],
      ["Poulet grillé mariné et frites", 20000, "Mariné au gingembre, ail, yaourt et épices."],
      ["Tilapia grillé aux épices indiennes", 20000, "Avec légumes ou frites."],
      ["Big brochettes mixtes, sauce chinoise, frites", 20000, "Viande de zébu, saucisse, poulet, crevettes."]
    ]}
  ]},

  { group: "Viandes, riz, pâtes et soupes", sections: [
    { title: "Viandes et poulets", items: [
      ["Émincé de bœuf sauté aux légumes", 15000],
      ["Filet poêlé", 18000, "Avec frites, salade ou légumes."],
      ["Filet à la sauce crème poivrée", 20000],
      ["Pavé de bœuf pané", 20000],
      ["Poulet poêlé", 20000, "Avec frites, salade ou légumes."],
      ["Poulet sauce curry douce", 20000],
      ["Poulet sauce crème poivrée", 20000],
      ["Croquettes de poulet enrobées de chapelure", 20000],
      ["Pané d'escalope de poulet farcie de fromage", 20000],
      ["Poulet rôti entier", 40000, "Commande la veille, s'il vous plaît.", { advance: true }],
      ["Poulet rôti entier farci à la viande hachée", 50000, "Commande la veille, s'il vous plaît.", { advance: true }]
    ]},
    { title: "Riz", items: [
      ["Tsock mixte", 20000, "Soupe de riz asiatique : riz, tsa siou, viande et poulet, boulette de viande et poisson, œuf, crevettes."],
      ["Bol renversé au poulet, crevettes", 20000, "Riz, poulet, champignon noir, œuf, crevettes."],
      ["Riz cantonnais à la langue de bœuf", 18000],
      ["Riz cantonnais chef", 20000, "Riz, viande de zébu, poulet, crevettes, œuf."],
      ["Paella maison", 22000, "Riz, légumes, viande de zébu, poulet, crevettes, œuf."],
      ["Tilapia vaventy (frit ou sauce)", 25000]
    ]},
    { title: "Fruits de mer", items: [
      ["Crevettes panées, frites", 20000],
      ["Beignets de crevettes", 20000],
      ["Crevettes cuites, sauce crème tomates chef", 20000]
    ]},
    { title: "Pâtes", items: [
      ["Spaghetti au beurre", 8000],
      ["Spaghetti au fromage", 10000],
      ["Macaronis à la bolognaise", 15000],
      ["Tagliatelles au poulet, sauce crème", 18000],
      ["Tagliatelles aux crevettes", 20000, "Enrobées d'une crème à l'ail et au persil."]
    ]},
    { title: "Soupes", items: [
      ["Soupe de poulet aux vermicelles maison", 18000],
      ["Soupe chinoise", 8000, "Pâtes, tsa siou, boulette de viande, œuf."],
      ["Soupe van tan", 10000, "Van tan, tsa siou, boulette de viande, œuf."],
      ["Soupe van tan mine", 12000, "Pâtes, van tan, tsa siou, boulette de viande, œuf."],
      ["Soupe spéciale maison", 20000, "Pâtes, van tan, tsa siou, viande et poulet, boulette, œuf, crevettes."]
    ]},
    { title: "Mine sao", items: [
      ["Mine sao au bœuf", 15000],
      ["Mine sao langue de bœuf", 18000],
      ["Mine sao au poulet", 18000],
      ["Mine sao aux crevettes", 20000],
      ["Mine sao spécial maison", 20000, "Pâtes, viande de zébu, poulet, crevettes, œuf."]
    ]},
    { title: "Accompagnements supplémentaires", items: [
      ["Pain", 1500],
      ["Riz", 2500],
      ["Légumes", 5000],
      ["Pâtes", 5000],
      ["Frites", 5000]
    ]}
  ]},

  { group: "Pizzas, sandwichs et burgers", sections: [
    { title: "Pizzas", items: [
      ["Marguerita", 18000, "Sauce tomate, fromage."],
      ["Petits légumes", 18000],
      ["4 fromages", 20000, "Sauce tomate, gouda, camembert, mozzarella."],   // À VÉRIFIER : le quatrième fromage n'est pas lisible
      ["Fermier", 20000],
      ["Maison", 22000],
      ["Terre et mer", 25000]
    ]},
    { title: "Sandwichs et burgers", items: [
      ["Sandwich végétarien", 5000],
      ["Sandwich à l'omelette", 7000],
      ["Sandwich au fromage", 9000],
      ["Sandwich à l'omelette, fromage", 10000],
      ["Sandwich à la pizza", 10000, "Sauce tomate, fromage."],
      ["Sandwich aux sardines", 10000],
      ["Sandwich au poulet", 12000],
      ["Sandwich spécial", 15000, "Poulet, fromage, légumes, frites."],
      ["Burger de bœuf, frites", 12000, "Viande hachée, fromage, œuf, laitue, tomate, sauce."],
      ["Burger de poulet, frites", 17000, "Poulet haché, fromage, œuf, laitue, tomate, sauce."]
    ]}
  ]}
];

/* Les tasses qui défilent en haut de la page d'accueil : ["nom affiché", "couleur de la boisson"] */
window.HERO_CUPS = [
  ["Thé de Sahambavy", "#8a4a1a"],
  ["Café noir", "#2b160d"],
  ["Chocolat chaud", "#4a2c1d"],
  ["Cappuccino", "#b0804f"],
  ["Thé au citron", "#caa23a"],
  ["Thé au lait", "#c9a27a"]
];

/* 3) Base de données partagée (avis, nouveautés, commandes)
   Laissez apiKey vide pour tester en « mode démo » (rien n'est partagé).
   Pour un vrai site, suivez l'étape 3 du fichier LISEZMOI.md puis collez ici
   les valeurs fournies par Firebase. */
window.FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};
