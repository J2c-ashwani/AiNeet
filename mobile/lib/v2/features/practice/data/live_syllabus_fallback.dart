/// Auto-synced from Postgres live syllabus (subjects=3, chapters=74, topics=407).
/// Do NOT invent synthetic IDs here — all IDs correspond 1:1 to public.subjects/chapters/topics.
const List<Map<String, dynamic>> kLiveSyllabusFallback = [
  {
    "id": 1,
    "name": "Physics",
    "icon": "⚡",
    "color": "#3b82f6",
    "chapters": [
      {
        "id": 8,
        "name": "Thermodynamics",
        "topics": [
          {
            "id": 543,
            "name": "Thermodynamic State Variables"
          },
          {
            "id": 544,
            "name": "Thermodynamic Processes (Adiabatic)"
          },
          {
            "id": 545,
            "name": "Carnot's Engine"
          },
          {
            "id": 546,
            "name": "Internal Energy"
          },
          {
            "id": 547,
            "name": "First Law of Thermodynamics"
          },
          {
            "id": 548,
            "name": "Work Done (P-V Curve)"
          }
        ]
      },
      {
        "id": 12,
        "name": "Current Electricity",
        "topics": [
          {
            "id": 64,
            "name": "Potentiometer"
          },
          {
            "id": 453,
            "name": "Electrical Resistance (Temperature Dependence & Resistivity)"
          },
          {
            "id": 454,
            "name": "Colour Coding of Resistances"
          },
          {
            "id": 455,
            "name": "Electric Current (Mobility)"
          },
          {
            "id": 456,
            "name": "Electric Current (Drift Velocity)"
          },
          {
            "id": 457,
            "name": "Meter Bridge"
          },
          {
            "id": 458,
            "name": "Current Density"
          },
          {
            "id": 459,
            "name": "Resistivity & Conductivity"
          },
          {
            "id": 460,
            "name": "Combination of Resistors (Series and Parallel)"
          },
          {
            "id": 461,
            "name": "Equivalent Resistance (Complex Circuits)"
          },
          {
            "id": 462,
            "name": "Electrical Energy/Power"
          },
          {
            "id": 463,
            "name": "Wheatstone Bridge"
          },
          {
            "id": 464,
            "name": "Kirchhoff's Rules (Loop Rule)"
          },
          {
            "id": 465,
            "name": "Heating Effect of Current"
          },
          {
            "id": 466,
            "name": "Electric Current (Equation)"
          },
          {
            "id": 467,
            "name": "Emf of Cell (Equivalent Emf/Internal Resistance)"
          },
          {
            "id": 468,
            "name": "Voltage Division and Current Division Rule"
          }
        ]
      },
      {
        "id": 76,
        "name": "Atoms",
        "topics": [
          {
            "id": 437,
            "name": "Bohr Model (Failure of Bohr's Theory)"
          },
          {
            "id": 438,
            "name": "Bohr Model (Energy of Electron in nth Orbit)"
          },
          {
            "id": 439,
            "name": "Hydrogen Spectrum"
          },
          {
            "id": 440,
            "name": "X-Rays (Properties)"
          },
          {
            "id": 441,
            "name": "Bohr Model (Radius in nth Orbit)"
          },
          {
            "id": 442,
            "name": "Thomson Model"
          },
          {
            "id": 443,
            "name": "de-Broglie's Explanation of Bohr's Quantization"
          }
        ]
      },
      {
        "id": 77,
        "name": "Alternating Current",
        "topics": [
          {
            "id": 444,
            "name": "AC Voltage on Inductor and Capacitor"
          },
          {
            "id": 445,
            "name": "Power Factor in AC Circuits"
          },
          {
            "id": 446,
            "name": "LCR Circuit (Impedance Variation)"
          },
          {
            "id": 447,
            "name": "Transformers"
          },
          {
            "id": 448,
            "name": "RMS Value of AC"
          },
          {
            "id": 449,
            "name": "LCR Circuit (Phasor Diagram)"
          },
          {
            "id": 450,
            "name": "Reactance of Capacitive Circuit"
          },
          {
            "id": 451,
            "name": "LCR Circuit (Phase Relationship)"
          }
        ]
      },
      {
        "id": 78,
        "name": "Centre of Mass and System of Particles & Rotational Motion",
        "topics": [
          {
            "id": 452,
            "name": "General"
          }
        ]
      },
      {
        "id": 79,
        "name": "Dual Nature of Radiation and Matter",
        "topics": [
          {
            "id": 469,
            "name": "General"
          }
        ]
      },
      {
        "id": 80,
        "name": "Electric Charges and Fields",
        "topics": [
          {
            "id": 470,
            "name": "Electric Field"
          },
          {
            "id": 471,
            "name": "Dipole in Non-Uniform External Field"
          },
          {
            "id": 472,
            "name": "Electric Dipole (Axis)"
          },
          {
            "id": 473,
            "name": "Electric Flux"
          },
          {
            "id": 474,
            "name": "Charging Methods (Induction, Friction, Conduction)"
          }
        ]
      },
      {
        "id": 81,
        "name": "Electromagnetic Induction",
        "topics": [
          {
            "id": 475,
            "name": "Mutual Inductance (Coaxial Solenoids)"
          },
          {
            "id": 476,
            "name": "Magnetic Flux"
          },
          {
            "id": 477,
            "name": "Faraday's Law (Lenz's Law)"
          },
          {
            "id": 478,
            "name": "Inductor (Energy Stored)"
          },
          {
            "id": 479,
            "name": "Self-Inductance"
          }
        ]
      },
      {
        "id": 82,
        "name": "Electromagnetic Waves",
        "topics": [
          {
            "id": 480,
            "name": "Relation Between E, B and Speed of Light"
          },
          {
            "id": 481,
            "name": "Intensity of EM Wave"
          },
          {
            "id": 482,
            "name": "EM Spectrum (Microwaves)"
          },
          {
            "id": 483,
            "name": "Characteristics of EM Waves"
          },
          {
            "id": 484,
            "name": "Displacement Current"
          }
        ]
      },
      {
        "id": 83,
        "name": "Electrostatic Potential and Capacitance",
        "topics": [
          {
            "id": 485,
            "name": "General"
          }
        ]
      },
      {
        "id": 84,
        "name": "Kinetic Theory",
        "topics": [
          {
            "id": 486,
            "name": "Mean Free Path"
          },
          {
            "id": 487,
            "name": "Average Kinetic Energy of Gas Molecule"
          },
          {
            "id": 488,
            "name": "RMS Speed"
          },
          {
            "id": 489,
            "name": "Ideal Gas Equation"
          },
          {
            "id": 490,
            "name": "Mean Square Speed"
          },
          {
            "id": 491,
            "name": "Charles' Law"
          },
          {
            "id": 492,
            "name": "Kinetic Theory of an Ideal Gas"
          }
        ]
      },
      {
        "id": 85,
        "name": "Magnetism and Matter",
        "topics": [
          {
            "id": 493,
            "name": "Magnetic Susceptibility"
          },
          {
            "id": 494,
            "name": "Magnetic Permeability"
          },
          {
            "id": 495,
            "name": "Magnetism and Gauss's Law"
          },
          {
            "id": 496,
            "name": "Diamagnetism, Paramagnetism, Ferromagnetism"
          },
          {
            "id": 497,
            "name": "Bar Magnet (Angular SHM, Tangent Law)"
          },
          {
            "id": 498,
            "name": "Bar Magnet (Magnetic Dipole Moment, Field)"
          }
        ]
      },
      {
        "id": 86,
        "name": "Mechanical Properties of Fluids",
        "topics": [
          {
            "id": 499,
            "name": "Surface Tension (Capillary Rise)"
          },
          {
            "id": 500,
            "name": "Viscosity (Terminal Velocity)"
          },
          {
            "id": 501,
            "name": "Surface Tension (Bubbles Excess Pressure)"
          },
          {
            "id": 502,
            "name": "Surface Tension (Surface Energy)"
          },
          {
            "id": 503,
            "name": "Bernoulli's Equation (Pitot Tube)"
          },
          {
            "id": 504,
            "name": "Surface Tension"
          }
        ]
      },
      {
        "id": 87,
        "name": "Mechanical Properties of Solids",
        "topics": [
          {
            "id": 505,
            "name": "Hooke's Law"
          },
          {
            "id": 506,
            "name": "Shear Modulus (Modulus of Rigidity)"
          },
          {
            "id": 507,
            "name": "Stress and Strain (Tensile/Compressive)"
          },
          {
            "id": 508,
            "name": "Young's Modulus"
          }
        ]
      },
      {
        "id": 88,
        "name": "Moving Charges and Magnetism",
        "topics": [
          {
            "id": 509,
            "name": "Solenoid and Toroid"
          },
          {
            "id": 510,
            "name": "Magnetic Force (Direction and Properties)"
          },
          {
            "id": 511,
            "name": "Magnetic Field (Thin Straight Conductor)"
          },
          {
            "id": 512,
            "name": "Current Loop as Magnetic Dipole"
          },
          {
            "id": 513,
            "name": "Biot-Savart Law"
          },
          {
            "id": 514,
            "name": "Ampere's Circuital Law"
          },
          {
            "id": 515,
            "name": "Magnetic Field at Centre of Circular Arc"
          },
          {
            "id": 516,
            "name": "Magnetic Force on Current-Carrying Conductor"
          },
          {
            "id": 517,
            "name": "Velocity Selector, Cyclotron"
          }
        ]
      },
      {
        "id": 89,
        "name": "Nuclei",
        "topics": [
          {
            "id": 518,
            "name": "Mass-Energy and Nuclear Binding Energy"
          },
          {
            "id": 519,
            "name": "Nuclear Energy (Fission)"
          },
          {
            "id": 520,
            "name": "Atomic Masses (Electron Volt)"
          },
          {
            "id": 521,
            "name": "Radioactivity (Alpha/Beta Decay)"
          },
          {
            "id": 522,
            "name": "Radioactivity (Half-Life/Mean-Life)"
          },
          {
            "id": 523,
            "name": "Composition of Nucleus"
          },
          {
            "id": 524,
            "name": "Nuclear Density"
          },
          {
            "id": 525,
            "name": "Nuclear Energy (Chain Reaction)"
          }
        ]
      },
      {
        "id": 90,
        "name": "Oscillations",
        "topics": [
          {
            "id": 526,
            "name": "Simple Harmonic Motion (Phase)"
          },
          {
            "id": 527,
            "name": "Oscillations Due to a Spring"
          },
          {
            "id": 528,
            "name": "Energy in SHM"
          },
          {
            "id": 529,
            "name": "The Simple Pendulum"
          },
          {
            "id": 530,
            "name": "Velocity and Acceleration in SHM"
          },
          {
            "id": 531,
            "name": "SHM (Time Period and Frequency)"
          }
        ]
      },
      {
        "id": 91,
        "name": "Ray Optics and Optical Instruments",
        "topics": [
          {
            "id": 532,
            "name": "General"
          }
        ]
      },
      {
        "id": 92,
        "name": "Semiconductor Electronics",
        "topics": [
          {
            "id": 533,
            "name": "P-N Junction (Forward/Reverse Bias)"
          },
          {
            "id": 534,
            "name": "Transistor Configurations"
          },
          {
            "id": 535,
            "name": "Digital Electronics and Logic Gates"
          },
          {
            "id": 536,
            "name": "P-N Junction Formation"
          },
          {
            "id": 537,
            "name": "Zener Diode"
          },
          {
            "id": 538,
            "name": "Junction Diode as Rectifier"
          },
          {
            "id": 539,
            "name": "Semiconductor Diode"
          },
          {
            "id": 540,
            "name": "Photo Diode, LED, Solar Cell"
          }
        ]
      },
      {
        "id": 93,
        "name": "Thermal Properties of Matter",
        "topics": [
          {
            "id": 541,
            "name": "Heat Transfer (Conduction)"
          },
          {
            "id": 542,
            "name": "Calorimetry (Principle of Calorimetry)"
          }
        ]
      },
      {
        "id": 94,
        "name": "Wave Motion",
        "topics": [
          {
            "id": 549,
            "name": "General"
          }
        ]
      },
      {
        "id": 95,
        "name": "Wave Optics",
        "topics": [
          {
            "id": 550,
            "name": "Polarisation by Reflection (Brewster's Law)"
          },
          {
            "id": 551,
            "name": "Interference (YDSE - Positions of Fringes)"
          },
          {
            "id": 552,
            "name": "YDSE Fringe Width"
          },
          {
            "id": 553,
            "name": "Interference (YDSE - Shape of Fringes)"
          }
        ]
      }
    ]
  },
  {
    "id": 2,
    "name": "Chemistry",
    "icon": "🧪",
    "color": "#10b981",
    "chapters": [
      {
        "id": 19,
        "name": "Some Basic Concepts of Chemistry",
        "topics": [
          {
            "id": 630,
            "name": "Atoms and Molecules"
          },
          {
            "id": 631,
            "name": "Empirical And Molecular Formula"
          },
          {
            "id": 632,
            "name": "Concentration Terms & Application"
          },
          {
            "id": 633,
            "name": "Stoichiometry And Stoichiometric Calculations"
          },
          {
            "id": 634,
            "name": "Mole Concept"
          },
          {
            "id": 635,
            "name": "Dalton's Atomic Theory"
          },
          {
            "id": 679,
            "name": "Empirical and Molecular Formula"
          },
          {
            "id": 680,
            "name": "Stoichiometry and Stoichiometric Calculations"
          },
          {
            "id": 681,
            "name": "Miscellaneous"
          },
          {
            "id": 682,
            "name": "Mole"
          }
        ]
      },
      {
        "id": 24,
        "name": "Thermodynamics",
        "topics": [
          {
            "id": 643,
            "name": "Thermodynamic Processes"
          },
          {
            "id": 644,
            "name": "Spontaneity and Entropy"
          },
          {
            "id": 645,
            "name": "Enthalpy Change"
          },
          {
            "id": 646,
            "name": "Pressure-Volume Work"
          },
          {
            "id": 647,
            "name": "Gibbs Energy Change"
          },
          {
            "id": 684,
            "name": "Expansion or Contraction of a Gas"
          },
          {
            "id": 685,
            "name": "Second Law of Thermodynamics (Spontaneity)"
          },
          {
            "id": 686,
            "name": "Heat of Reaction (Constant Pressure vs Volume)"
          },
          {
            "id": 687,
            "name": "Bomb Calorimeter (dU and dH)"
          }
        ]
      },
      {
        "id": 25,
        "name": "Equilibrium",
        "topics": [
          {
            "id": 604,
            "name": "Solubility And Solubility Product"
          },
          {
            "id": 605,
            "name": "Equilibrium Constant"
          },
          {
            "id": 606,
            "name": "Acids and Bases"
          },
          {
            "id": 607,
            "name": "pH Calculation"
          },
          {
            "id": 608,
            "name": "Le Chatelier's Principle"
          },
          {
            "id": 667,
            "name": "Solubility and Solubility Product"
          },
          {
            "id": 668,
            "name": "Relationship Between K, Q and Gibbs Free Energy"
          },
          {
            "id": 669,
            "name": "Different Theory For Acid And Base"
          },
          {
            "id": 670,
            "name": "Application of Equilibrium Constant"
          },
          {
            "id": 671,
            "name": "Equilibrium Constant of Various Equilibrium"
          }
        ]
      },
      {
        "id": 26,
        "name": "Redox Reactions",
        "topics": [
          {
            "id": 623,
            "name": "Oxidation Number"
          },
          {
            "id": 624,
            "name": "Types of Redox Reaction"
          },
          {
            "id": 625,
            "name": "Balancing of Redox Reaction"
          }
        ]
      },
      {
        "id": 28,
        "name": "Hydrocarbons",
        "topics": [
          {
            "id": 613,
            "name": "Chemical Properties of Alkene"
          },
          {
            "id": 614,
            "name": "Preparation of Alkene"
          },
          {
            "id": 615,
            "name": "Preparation of Alkane"
          },
          {
            "id": 616,
            "name": "Aromatic Hydrocarbon"
          },
          {
            "id": 617,
            "name": "Conformations"
          },
          {
            "id": 673,
            "name": "Chemical Properties of Alkane"
          },
          {
            "id": 674,
            "name": "Physical Properties of Alkane"
          },
          {
            "id": 675,
            "name": "Test of Unsaturation of Alkene"
          }
        ]
      },
      {
        "id": 30,
        "name": "Solutions",
        "topics": [
          {
            "id": 626,
            "name": "Colligative Properties"
          },
          {
            "id": 627,
            "name": "Ideal And Non-Ideal Solutions"
          },
          {
            "id": 628,
            "name": "Vapour Pressure of Liquid Solutions"
          },
          {
            "id": 629,
            "name": "Solubility"
          },
          {
            "id": 677,
            "name": "Ideal and Non-Ideal Solutions"
          },
          {
            "id": 678,
            "name": "Binary Solution"
          }
        ]
      },
      {
        "id": 31,
        "name": "Electrochemistry",
        "topics": [
          {
            "id": 164,
            "name": "Electrolysis"
          },
          {
            "id": 599,
            "name": "Faraday's Laws"
          },
          {
            "id": 600,
            "name": "Kohlrausch's Law"
          },
          {
            "id": 601,
            "name": "Conductance and Conductivity"
          },
          {
            "id": 602,
            "name": "Nernst Equation"
          },
          {
            "id": 603,
            "name": "Electrochemical Series"
          },
          {
            "id": 665,
            "name": "Cell Constant"
          },
          {
            "id": 666,
            "name": "Molar Conductivity"
          }
        ]
      },
      {
        "id": 32,
        "name": "Chemical Kinetics",
        "topics": [
          {
            "id": 581,
            "name": "Activation Energy"
          },
          {
            "id": 582,
            "name": "Integrated Rate Equations"
          },
          {
            "id": 583,
            "name": "Rate Constant"
          },
          {
            "id": 584,
            "name": "Order of Reaction"
          },
          {
            "id": 585,
            "name": "Temperature Dependence of Reaction Rate"
          },
          {
            "id": 653,
            "name": "Experimental Determination of Order"
          },
          {
            "id": 654,
            "name": "Temperature Dependence of Rate"
          },
          {
            "id": 655,
            "name": "Ratio of Rate Constants at Different Temperatures"
          },
          {
            "id": 656,
            "name": "Potential Energy Curve"
          }
        ]
      },
      {
        "id": 35,
        "name": "Aldehydes, Ketones and Carboxylic Acids",
        "topics": [
          {
            "id": 557,
            "name": "Chemical Reactions of Aldehydes And Ketones"
          },
          {
            "id": 558,
            "name": "Methods of Preparation"
          },
          {
            "id": 559,
            "name": "Physical Properties"
          },
          {
            "id": 560,
            "name": "Carboxylic Acid"
          },
          {
            "id": 649,
            "name": "General"
          }
        ]
      },
      {
        "id": 96,
        "name": "Alcohols, Phenols and Ethers",
        "topics": [
          {
            "id": 554,
            "name": "Alcohols"
          },
          {
            "id": 555,
            "name": "Phenols"
          },
          {
            "id": 556,
            "name": "Ethers"
          },
          {
            "id": 648,
            "name": "General"
          }
        ]
      },
      {
        "id": 97,
        "name": "Amines",
        "topics": [
          {
            "id": 561,
            "name": "Chemical Reactions of Amines"
          },
          {
            "id": 562,
            "name": "Preparation of Amines"
          },
          {
            "id": 563,
            "name": "Diazonium Salts"
          },
          {
            "id": 650,
            "name": "Chemical Reactions of Amines & Anilines"
          }
        ]
      },
      {
        "id": 98,
        "name": "Atomic Structure",
        "topics": [
          {
            "id": 564,
            "name": "Bohr's Model For Hydrogen Atom"
          },
          {
            "id": 565,
            "name": "Quantum Mechanical Model"
          },
          {
            "id": 566,
            "name": "Atomic Terms and Quantum Numbers"
          },
          {
            "id": 651,
            "name": "General"
          }
        ]
      },
      {
        "id": 99,
        "name": "Biomolecules",
        "topics": [
          {
            "id": 567,
            "name": "Disaccharides"
          },
          {
            "id": 568,
            "name": "Proteins"
          },
          {
            "id": 569,
            "name": "Vitamins"
          },
          {
            "id": 570,
            "name": "Enzymes"
          },
          {
            "id": 571,
            "name": "Nucleic Acids"
          },
          {
            "id": 572,
            "name": "Glucose"
          },
          {
            "id": 573,
            "name": "Monosaccharides"
          }
        ]
      },
      {
        "id": 100,
        "name": "Chemical Bonding and Molecular Structure",
        "topics": [
          {
            "id": 574,
            "name": "Bond Parameters"
          },
          {
            "id": 575,
            "name": "Dipole Moment"
          },
          {
            "id": 576,
            "name": "Kossel-Lewis Approach"
          },
          {
            "id": 577,
            "name": "VSEPR Theory"
          },
          {
            "id": 578,
            "name": "Hybridisation"
          },
          {
            "id": 579,
            "name": "Hydrogen Bonds"
          },
          {
            "id": 580,
            "name": "Molecular Orbital Theory"
          },
          {
            "id": 652,
            "name": "General"
          }
        ]
      },
      {
        "id": 101,
        "name": "Classification of Elements and Periodicity in Properties",
        "topics": [
          {
            "id": 586,
            "name": "Nomenclature of Elements"
          },
          {
            "id": 587,
            "name": "Periodic Properties"
          },
          {
            "id": 588,
            "name": "Electronic Configuration"
          },
          {
            "id": 657,
            "name": "General"
          }
        ]
      },
      {
        "id": 102,
        "name": "Coordination Compounds",
        "topics": [
          {
            "id": 589,
            "name": "Ligand Field Theory"
          },
          {
            "id": 590,
            "name": "Chelation and Denticity"
          },
          {
            "id": 591,
            "name": "Magnetism"
          },
          {
            "id": 592,
            "name": "Nomenclature"
          },
          {
            "id": 593,
            "name": "Isomerism"
          },
          {
            "id": 594,
            "name": "Werner's Theory"
          },
          {
            "id": 658,
            "name": "Nomenclature of Coordination Compounds"
          },
          {
            "id": 659,
            "name": "Coordination Compounds"
          },
          {
            "id": 660,
            "name": "Stability of Coordination Compounds"
          },
          {
            "id": 661,
            "name": "Isomerism In Coordination Compounds"
          },
          {
            "id": 662,
            "name": "Important Terms in Coordination Compounds"
          },
          {
            "id": 663,
            "name": "Application of Coordination Compounds"
          }
        ]
      },
      {
        "id": 103,
        "name": "d- and f- Block Elements",
        "topics": [
          {
            "id": 595,
            "name": "General Properties of Transition Elements"
          },
          {
            "id": 596,
            "name": "Inner Transition Elements"
          },
          {
            "id": 597,
            "name": "Chemical Properties"
          },
          {
            "id": 598,
            "name": "The Lanthanoids"
          },
          {
            "id": 664,
            "name": "General"
          }
        ]
      },
      {
        "id": 104,
        "name": "Haloalkanes and Haloarenes",
        "topics": [
          {
            "id": 609,
            "name": "Chemical Properties"
          },
          {
            "id": 610,
            "name": "Nucleophilic Substitution Reactions"
          },
          {
            "id": 611,
            "name": "Preparation of Haloalkanes"
          },
          {
            "id": 612,
            "name": "Classification"
          },
          {
            "id": 672,
            "name": "General"
          }
        ]
      },
      {
        "id": 105,
        "name": "Organic Chemistry - Some basic Principles and Techniques",
        "topics": [
          {
            "id": 618,
            "name": "Methods of Purification"
          },
          {
            "id": 619,
            "name": "Reaction Intermediate"
          },
          {
            "id": 620,
            "name": "Nomenclature of Organic Compounds"
          },
          {
            "id": 621,
            "name": "Isomerism"
          },
          {
            "id": 622,
            "name": "Qualitative Analysis"
          },
          {
            "id": 676,
            "name": "General"
          }
        ]
      },
      {
        "id": 106,
        "name": "The p-Block Elements",
        "topics": [
          {
            "id": 636,
            "name": "Allotropes of Carbon"
          },
          {
            "id": 637,
            "name": "Group 13 and 14 Elements"
          },
          {
            "id": 638,
            "name": "Group 15 Elements"
          },
          {
            "id": 639,
            "name": "Group 16 Elements"
          },
          {
            "id": 640,
            "name": "Group 17 Elements"
          },
          {
            "id": 641,
            "name": "Group 18 Elements"
          },
          {
            "id": 642,
            "name": "Oxoacids of Sulphur"
          },
          {
            "id": 683,
            "name": "General"
          }
        ]
      }
    ]
  },
  {
    "id": 3,
    "name": "Biology",
    "icon": "🧬",
    "color": "#f97316",
    "chapters": [
      {
        "id": 37,
        "name": "The Living World",
        "topics": [
          {
            "id": 338,
            "name": "Diversity in the Living World"
          },
          {
            "id": 339,
            "name": "Taxonomic Categories"
          },
          {
            "id": 340,
            "name": "Taxonomical Aids"
          }
        ]
      },
      {
        "id": 38,
        "name": "Biological Classification",
        "topics": [
          {
            "id": 341,
            "name": "Introduction"
          },
          {
            "id": 342,
            "name": "Kingdom Monera"
          },
          {
            "id": 343,
            "name": "Kingdom Protista"
          },
          {
            "id": 344,
            "name": "Kingdom Fungi"
          },
          {
            "id": 345,
            "name": "Kingdom Animalia"
          },
          {
            "id": 346,
            "name": "Viruses, Viroids, Prions & Lichens"
          }
        ]
      },
      {
        "id": 39,
        "name": "Plant Kingdom",
        "topics": [
          {
            "id": 208,
            "name": "Algae"
          },
          {
            "id": 209,
            "name": "Bryophytes"
          },
          {
            "id": 210,
            "name": "Pteridophytes"
          },
          {
            "id": 211,
            "name": "Gymnosperms"
          },
          {
            "id": 212,
            "name": "Angiosperms"
          },
          {
            "id": 337,
            "name": "Plant Life Cycles"
          }
        ]
      },
      {
        "id": 40,
        "name": "Animal Kingdom",
        "topics": [
          {
            "id": 308,
            "name": "Basis of Classification"
          },
          {
            "id": 309,
            "name": "Porifera, Coelenterata, Ctenophora, Platyhelminthes & Aschelminthes"
          },
          {
            "id": 310,
            "name": "Annelida, Arthropoda, Mollusca & Echinodermata"
          },
          {
            "id": 311,
            "name": "Hemichordata & Chordata"
          },
          {
            "id": 312,
            "name": "Cyclostomata, Chondrichthyes & Osteichthyes"
          },
          {
            "id": 313,
            "name": "Amphibia, Reptilia, Aves & Mammalia"
          }
        ]
      },
      {
        "id": 41,
        "name": "Morphology of Flowering Plants",
        "topics": [
          {
            "id": 347,
            "name": "The Root"
          },
          {
            "id": 348,
            "name": "The Stem"
          },
          {
            "id": 349,
            "name": "The Leaf"
          },
          {
            "id": 350,
            "name": "The Flower"
          },
          {
            "id": 351,
            "name": "The Fruit"
          },
          {
            "id": 352,
            "name": "The Seed"
          },
          {
            "id": 353,
            "name": "Description of Familes-Fabaceae, Solanaceae, Liliaceae"
          }
        ]
      },
      {
        "id": 42,
        "name": "Anatomy of Flowering Plants",
        "topics": [
          {
            "id": 354,
            "name": "Meristematic Tissues"
          },
          {
            "id": 355,
            "name": "Permanent Tissues"
          },
          {
            "id": 356,
            "name": "Tissue System"
          },
          {
            "id": 357,
            "name": "Anatomy of Dicot & Monocot Plants"
          },
          {
            "id": 358,
            "name": "Secondary Growth"
          }
        ]
      },
      {
        "id": 44,
        "name": "Biomolecules",
        "topics": [
          {
            "id": 238,
            "name": "Enzymes"
          },
          {
            "id": 292,
            "name": "Analysis of Chemical Composition"
          },
          {
            "id": 293,
            "name": "Primary & Secondary Metabolites"
          },
          {
            "id": 294,
            "name": "Biomacromolecules & Proteins"
          },
          {
            "id": 295,
            "name": "Polysaccharides, Nucleic Acids & Types of Bond"
          }
        ]
      },
      {
        "id": 48,
        "name": "Genetics and Evolution",
        "topics": [
          {
            "id": 425,
            "name": "Origin of Life & Theories of Evolution"
          },
          {
            "id": 426,
            "name": "Evidences of Evolution"
          },
          {
            "id": 427,
            "name": "Adaptive Radiation"
          },
          {
            "id": 428,
            "name": "Biological Evolution And Mechanism of Evolution"
          },
          {
            "id": 429,
            "name": "Hardy-Weinberg Principle"
          },
          {
            "id": 430,
            "name": "Human Evolution"
          }
        ]
      },
      {
        "id": 52,
        "name": "Human Reproduction",
        "topics": [
          {
            "id": 283,
            "name": "Gametogenesis"
          },
          {
            "id": 431,
            "name": "Male Reproductive System"
          },
          {
            "id": 432,
            "name": "Female Reproductive System"
          },
          {
            "id": 433,
            "name": "Menstrual Cycle"
          },
          {
            "id": 434,
            "name": "Fertilisation and Implantation"
          },
          {
            "id": 435,
            "name": "Pregnancy and Embryonic Development"
          },
          {
            "id": 436,
            "name": "Parturition and Lactation"
          }
        ]
      },
      {
        "id": 53,
        "name": "Structural Organisation in Animals",
        "topics": [
          {
            "id": 287,
            "name": "Epithelial & Connective Tissue"
          },
          {
            "id": 288,
            "name": "Muscle Tissue & Neural Tissue"
          },
          {
            "id": 289,
            "name": "Earthworm"
          },
          {
            "id": 290,
            "name": "Cockroach"
          },
          {
            "id": 291,
            "name": "Frog"
          }
        ]
      },
      {
        "id": 54,
        "name": "Breathing and Exchange of Gases",
        "topics": [
          {
            "id": 296,
            "name": "Mechanism of Breathing"
          },
          {
            "id": 297,
            "name": "Respiratory Volumes & Capacities"
          },
          {
            "id": 298,
            "name": "Exchange and Transport of Gases"
          },
          {
            "id": 299,
            "name": "Regulation & Disorders of Respiratory System"
          }
        ]
      },
      {
        "id": 55,
        "name": "Body Fluids and Circulation",
        "topics": [
          {
            "id": 300,
            "name": "Blood and Lymph"
          },
          {
            "id": 301,
            "name": "Circulatory Pathways"
          },
          {
            "id": 302,
            "name": "Double Circulation & Regulation of Cardiac Activity"
          },
          {
            "id": 303,
            "name": "Disorders of Circulatory System"
          }
        ]
      },
      {
        "id": 56,
        "name": "Excretory Products and their Elimination",
        "topics": [
          {
            "id": 304,
            "name": "Excretory Organs & Human Excretory System"
          },
          {
            "id": 305,
            "name": "Urine Formation & Function of Tubules"
          },
          {
            "id": 306,
            "name": "Mechanism of Concentration, Regulation & Micturition"
          },
          {
            "id": 307,
            "name": "Role of Other Organs & Excretory Disorders"
          }
        ]
      },
      {
        "id": 57,
        "name": "Neural Control and Coordination",
        "topics": [
          {
            "id": 314,
            "name": "Neural System, Human Neural System & Neuron"
          },
          {
            "id": 315,
            "name": "Central Nervous System & Reflex Action"
          },
          {
            "id": 316,
            "name": "Reflex Action & Reflex Arc"
          },
          {
            "id": 317,
            "name": "Sensory Organs - Eye"
          },
          {
            "id": 318,
            "name": "Sensory Organs - Ear"
          }
        ]
      },
      {
        "id": 58,
        "name": "Locomotion and Movement",
        "topics": [
          {
            "id": 319,
            "name": "Types of Movement & Muscle"
          },
          {
            "id": 320,
            "name": "Skeletal System"
          },
          {
            "id": 321,
            "name": "Joints"
          },
          {
            "id": 322,
            "name": "Disorders of Muscular & Skeletal System"
          }
        ]
      },
      {
        "id": 59,
        "name": "Chemical Coordination and Integration",
        "topics": [
          {
            "id": 323,
            "name": "Hypothalamus, Pituitary Gland & Pineal Gland"
          },
          {
            "id": 324,
            "name": "Thyroid, Parathyroid & Thymus"
          },
          {
            "id": 325,
            "name": "Adrenal Gland & Pancreas"
          },
          {
            "id": 326,
            "name": "Testis, Ovary & Hormones of Heart, Kidney & GI Tract"
          },
          {
            "id": 327,
            "name": "Mechanism of Hormone Action"
          }
        ]
      },
      {
        "id": 60,
        "name": "Cell: The Unit of Life",
        "topics": [
          {
            "id": 328,
            "name": "An Overview of Cell and Cell Theory"
          },
          {
            "id": 329,
            "name": "Prokaryotic Cells"
          },
          {
            "id": 330,
            "name": "Endomembrane System"
          },
          {
            "id": 331,
            "name": "Mitochondria, Plastids, Ribosomes"
          },
          {
            "id": 332,
            "name": "Cytoskeleton, Cilia and Flagella, Centrosome and Centrioles"
          },
          {
            "id": 333,
            "name": "Nucleus and Microbodies"
          }
        ]
      },
      {
        "id": 61,
        "name": "Cell Cycle and Cell Division",
        "topics": [
          {
            "id": 334,
            "name": "Cell Cycle"
          },
          {
            "id": 335,
            "name": "Mitosis"
          },
          {
            "id": 336,
            "name": "Meiosis"
          }
        ]
      },
      {
        "id": 62,
        "name": "Respiration in Plants",
        "topics": [
          {
            "id": 359,
            "name": "Glycolysis & Fermentation"
          },
          {
            "id": 360,
            "name": "Aerobic Respiration"
          },
          {
            "id": 361,
            "name": "Respiratory Balance Sheet & Amphibolic Pathway"
          },
          {
            "id": 362,
            "name": "Respiratory Quotient"
          }
        ]
      },
      {
        "id": 63,
        "name": "Photosynthesis in Higher Plants",
        "topics": [
          {
            "id": 363,
            "name": "Experiments of Photosynthesis"
          },
          {
            "id": 364,
            "name": "Location & Pigments of Photosynthesis"
          },
          {
            "id": 365,
            "name": "Light Reaction & Electron Transport"
          },
          {
            "id": 366,
            "name": "Where are ATP & NADPH Used?"
          },
          {
            "id": 367,
            "name": "C4 Pathway & Photorespiration"
          },
          {
            "id": 368,
            "name": "Factors Affecting Photosynthesis"
          }
        ]
      },
      {
        "id": 64,
        "name": "Plant Growth and Development",
        "topics": [
          {
            "id": 369,
            "name": "Growth"
          },
          {
            "id": 370,
            "name": "Differentiation, Dedifferentiation, Redifferentiation and Development"
          },
          {
            "id": 371,
            "name": "Plant Growth Regulators"
          },
          {
            "id": 372,
            "name": "Photoperiodism, Vernalisation, Seed Dormancy"
          }
        ]
      },
      {
        "id": 65,
        "name": "Human Health and Diseases",
        "topics": [
          {
            "id": 373,
            "name": "Common Disease in Humans"
          },
          {
            "id": 374,
            "name": "Immunity"
          },
          {
            "id": 375,
            "name": "AIDS"
          },
          {
            "id": 376,
            "name": "Cancer"
          },
          {
            "id": 377,
            "name": "Drugs & Alcohol Abuse"
          }
        ]
      },
      {
        "id": 66,
        "name": "Ecosystem",
        "topics": [
          {
            "id": 378,
            "name": "Ecosystem-Structure And Function"
          },
          {
            "id": 379,
            "name": "Productivity"
          },
          {
            "id": 380,
            "name": "Decomposition"
          },
          {
            "id": 381,
            "name": "Energy Flow & Ecological Pyramids"
          },
          {
            "id": 382,
            "name": "Ecological Succession"
          },
          {
            "id": 383,
            "name": "Nutrient Cycling"
          },
          {
            "id": 384,
            "name": "Ecosystem Services"
          }
        ]
      },
      {
        "id": 67,
        "name": "Organisms and Populations",
        "topics": [
          {
            "id": 385,
            "name": "Major Biomes, Abiotic Factors and Responses to Abiotic Factors"
          },
          {
            "id": 386,
            "name": "Adaptations"
          },
          {
            "id": 387,
            "name": "Population Attributes, Population Growth and Life History Variation"
          },
          {
            "id": 388,
            "name": "Population Interactions"
          }
        ]
      },
      {
        "id": 68,
        "name": "Microbes in Human Welfare",
        "topics": [
          {
            "id": 389,
            "name": "Microbes in Household & Industrial Product"
          },
          {
            "id": 390,
            "name": "Microbes in Sewage Treatment"
          },
          {
            "id": 391,
            "name": "Microbes as Biocontrol Agents"
          }
        ]
      },
      {
        "id": 69,
        "name": "Molecular Basis of Inheritance",
        "topics": [
          {
            "id": 392,
            "name": "DNA"
          },
          {
            "id": 393,
            "name": "The Search For Genetic Material And RNA World"
          },
          {
            "id": 394,
            "name": "Replication"
          },
          {
            "id": 395,
            "name": "Transcription"
          },
          {
            "id": 396,
            "name": "Genetic Code"
          },
          {
            "id": 397,
            "name": "Translation"
          },
          {
            "id": 398,
            "name": "Regulation of Gene Expression"
          },
          {
            "id": 399,
            "name": "Human Genome Project And DNA Fingerprinting"
          }
        ]
      },
      {
        "id": 70,
        "name": "Principles of Inheritance and Variation",
        "topics": [
          {
            "id": 400,
            "name": "Mendal's Laws of Inheritance And Inheritance of One Gene"
          },
          {
            "id": 401,
            "name": "Inheritance of Two Genes"
          },
          {
            "id": 402,
            "name": "Chromosomal Theory of Inheritance"
          },
          {
            "id": 403,
            "name": "Linkage and Recombination, Polygenic Inheritance and Pleiotropy"
          },
          {
            "id": 404,
            "name": "Sex Determination And Mutation"
          },
          {
            "id": 405,
            "name": "Genetic Disorders"
          }
        ]
      },
      {
        "id": 71,
        "name": "Sexual Reproduction in Flowering Plants",
        "topics": [
          {
            "id": 406,
            "name": "Flower and Pre-fertilisation"
          },
          {
            "id": 407,
            "name": "Double Fertilisation"
          },
          {
            "id": 408,
            "name": "Post Fertilisation"
          },
          {
            "id": 409,
            "name": "Apomixis and Polyembryony"
          }
        ]
      },
      {
        "id": 72,
        "name": "Reproductive Health",
        "topics": [
          {
            "id": 410,
            "name": "Reproductive Health Problems and Strategies"
          },
          {
            "id": 411,
            "name": "Population Stabilisation and Birth Control"
          },
          {
            "id": 412,
            "name": "Medical Termination of Pregnancy And Sexual Transmitted Diseases"
          },
          {
            "id": 413,
            "name": "Infertility"
          }
        ]
      },
      {
        "id": 73,
        "name": "Biodiversity and Conservation",
        "topics": [
          {
            "id": 414,
            "name": "Biodiversity & Patterns of Biodiversity"
          },
          {
            "id": 415,
            "name": "Importance & Loss of Biodiverstiy"
          },
          {
            "id": 416,
            "name": "Biodiverstiy Conservation"
          }
        ]
      },
      {
        "id": 74,
        "name": "Biotechnology: Principles and Processes",
        "topics": [
          {
            "id": 417,
            "name": "Tools of Recombinant DNA Technology"
          },
          {
            "id": 418,
            "name": "Processes of Recombinant DNA Technology"
          }
        ]
      },
      {
        "id": 75,
        "name": "Biotechnology and its Applications",
        "topics": [
          {
            "id": 422,
            "name": "Biotechnological Application in Agriculture"
          },
          {
            "id": 423,
            "name": "Biotechnological Application in Medicine"
          },
          {
            "id": 424,
            "name": "Ethical Issues"
          }
        ]
      }
    ]
  }
];
