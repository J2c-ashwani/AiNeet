/// Auto-synced from Postgres live syllabus (subjects=3, chapters=80, topics=796).
/// Do NOT invent synthetic IDs here — all IDs correspond 1:1 to public.subjects/chapters/topics.
const List<Map<String, dynamic>> kLiveSyllabusFallback = [
  {
    "id": 1,
    "name": "Physics",
    "icon": "⚡",
    "color": "#3b82f6",
    "chapters": [
      {
        "id": 114,
        "name": "Units and Measurement",
        "class_level": 11,
        "order_index": 1,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 929,
            "name": "SI Units, Fundamental & Derived Quantities",
            "question_count": 5
          },
          {
            "id": 930,
            "name": "Dimensions & Dimensional Formulas",
            "question_count": 6
          },
          {
            "id": 931,
            "name": "Dimensional Analysis (Homogeneity & Deducing Relations)",
            "question_count": 4
          },
          {
            "id": 932,
            "name": "Significant Figures & Rounding Off Rules",
            "question_count": 4
          },
          {
            "id": 933,
            "name": "Errors in Measurement (Absolute, Relative & Combination)",
            "question_count": 5
          },
          {
            "id": 934,
            "name": "Vernier Callipers & Screw Gauge (Least Count & Zero Error)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 115,
        "name": "Motion in a Straight Line",
        "class_level": 11,
        "order_index": 2,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 935,
            "name": "Distance, Displacement, Average Speed & Velocity",
            "question_count": 4
          },
          {
            "id": 936,
            "name": "Instantaneous Velocity & Acceleration (Calculus Applications)",
            "question_count": 4
          },
          {
            "id": 937,
            "name": "Equations of Uniformly Accelerated Motion",
            "question_count": 5
          },
          {
            "id": 938,
            "name": "Motion Under Gravity (Free Fall & Vertical Projection)",
            "question_count": 4
          },
          {
            "id": 939,
            "name": "Displacement in nth Second & Stopping Distance",
            "question_count": 5
          },
          {
            "id": 940,
            "name": "Kinematical Graphs (x-t, v-t, a-t & Area/Slope)",
            "question_count": 3
          },
          {
            "id": 941,
            "name": "Relative Velocity in One Dimension",
            "question_count": 3
          }
        ]
      },
      {
        "id": 116,
        "name": "Motion in a Plane",
        "class_level": 11,
        "order_index": 3,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 942,
            "name": "Scalars, Vectors, Unit Vectors & Resolution",
            "question_count": 5
          },
          {
            "id": 943,
            "name": "Scalar (Dot) & Vector (Cross) Products",
            "question_count": 3
          },
          {
            "id": 944,
            "name": "Motion in a Plane with Constant Acceleration",
            "question_count": 3
          },
          {
            "id": 945,
            "name": "Ground-to-Ground Projectile Motion (Time, Height, Range)",
            "question_count": 6
          },
          {
            "id": 946,
            "name": "Horizontal Projectile, Inclined Plane & Equation of Trajectory",
            "question_count": 3
          },
          {
            "id": 947,
            "name": "Relative Velocity in 2D (River-Boat & Rain-Umbrella)",
            "question_count": 5
          },
          {
            "id": 948,
            "name": "Uniform Circular Motion & Centripetal Acceleration",
            "question_count": 3
          }
        ]
      },
      {
        "id": 117,
        "name": "Laws of Motion",
        "class_level": 11,
        "order_index": 4,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 949,
            "name": "Newton's First & Second Laws, Impulse & Momentum",
            "question_count": 9
          },
          {
            "id": 950,
            "name": "Newton's Third Law & Conservation of Linear Momentum",
            "question_count": 3
          },
          {
            "id": 951,
            "name": "Equilibrium of Concurrent Forces & Tension",
            "question_count": 3
          },
          {
            "id": 952,
            "name": "Connected Blocks, Pulleys & Atwood Machine",
            "question_count": 2
          },
          {
            "id": 953,
            "name": "Pseudo Force & Apparent Weight in Lift",
            "question_count": 3
          },
          {
            "id": 954,
            "name": "Static, Limiting & Kinetic Friction (Horizontal & Inclined)",
            "question_count": 5
          },
          {
            "id": 955,
            "name": "Dynamics of Circular Motion & Banking of Roads",
            "question_count": 3
          }
        ]
      },
      {
        "id": 118,
        "name": "Work, Energy and Power",
        "class_level": 11,
        "order_index": 5,
        "question_count": 28,
        "one_liner_count": 13,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 956,
            "name": "Work Done by Constant & Variable Forces",
            "question_count": 4
          },
          {
            "id": 957,
            "name": "Kinetic Energy & Work-Energy Theorem",
            "question_count": 5
          },
          {
            "id": 958,
            "name": "Conservative Forces & Potential Energy (Gravitational & Spring)",
            "question_count": 4
          },
          {
            "id": 959,
            "name": "Conservation of Mechanical Energy & Vertical Circular Motion",
            "question_count": 4
          },
          {
            "id": 960,
            "name": "Power, Instantaneous Power & Efficiency",
            "question_count": 6
          },
          {
            "id": 961,
            "name": "Elastic & Inelastic Collisions (1D & 2D, Coefficient of Restitution)",
            "question_count": 5
          }
        ]
      },
      {
        "id": 78,
        "name": "System of Particles and Rotational Motion",
        "class_level": 11,
        "order_index": 6,
        "question_count": 39,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 21,
          "hard": 8
        },
        "topics": [
          {
            "id": 962,
            "name": "Centre of Mass & Motion of Centre of Mass",
            "question_count": 5
          },
          {
            "id": 963,
            "name": "Torque, Couple & Angular Momentum",
            "question_count": 4
          },
          {
            "id": 964,
            "name": "Conservation of Angular Momentum & Equilibrium of Rigid Bodies",
            "question_count": 6
          },
          {
            "id": 965,
            "name": "Moment of Inertia & Parallel / Perpendicular Axes Theorems",
            "question_count": 6
          },
          {
            "id": 966,
            "name": "Rotational Kinematics, Kinetic Energy & Dynamics (tau = I alpha)",
            "question_count": 13
          },
          {
            "id": 967,
            "name": "Rolling Motion Without Slipping on Horizontal & Inclined Planes",
            "question_count": 5
          }
        ]
      },
      {
        "id": 119,
        "name": "Gravitation",
        "class_level": 11,
        "order_index": 7,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 968,
            "name": "Newton's Universal Law of Gravitation & Superposition",
            "question_count": 6
          },
          {
            "id": 969,
            "name": "Acceleration Due to Gravity (Variation with Altitude & Depth)",
            "question_count": 2
          },
          {
            "id": 970,
            "name": "Gravitational Field Intensity & Potential",
            "question_count": 6
          },
          {
            "id": 971,
            "name": "Gravitational Potential Energy & Escape Velocity",
            "question_count": 6
          },
          {
            "id": 972,
            "name": "Orbital Velocity, Time Period & Energy of Satellites",
            "question_count": 4
          },
          {
            "id": 973,
            "name": "Kepler's Laws of Planetary Motion",
            "question_count": 4
          }
        ]
      },
      {
        "id": 87,
        "name": "Mechanical Properties of Solids",
        "class_level": 11,
        "order_index": 8,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 505,
            "name": "Hooke's Law",
            "question_count": 3
          },
          {
            "id": 506,
            "name": "Shear Modulus (Modulus of Rigidity)",
            "question_count": 4
          },
          {
            "id": 507,
            "name": "Stress and Strain (Tensile/Compressive)",
            "question_count": 2
          },
          {
            "id": 508,
            "name": "Young's Modulus",
            "question_count": 3
          },
          {
            "id": 974,
            "name": "Stress and Strain (Tensile, Compressive & Volumetric)",
            "question_count": 2
          },
          {
            "id": 975,
            "name": "Hooke's Law & Stress-Strain Curve",
            "question_count": 2
          },
          {
            "id": 976,
            "name": "Young's Modulus & Elongation of Loaded Wire",
            "question_count": 5
          },
          {
            "id": 977,
            "name": "Shear Modulus, Bulk Modulus & Poisson Ratio",
            "question_count": 4
          },
          {
            "id": 978,
            "name": "Elastic Potential Energy Stored in a Stretched Wire",
            "question_count": 3
          }
        ]
      },
      {
        "id": 86,
        "name": "Mechanical Properties of Fluids",
        "class_level": 11,
        "order_index": 9,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 499,
            "name": "Surface Tension (Capillary Rise)",
            "question_count": 4
          },
          {
            "id": 500,
            "name": "Viscosity (Terminal Velocity)",
            "question_count": 0
          },
          {
            "id": 501,
            "name": "Surface Tension (Bubbles Excess Pressure)",
            "question_count": 3
          },
          {
            "id": 502,
            "name": "Surface Tension (Surface Energy)",
            "question_count": 2
          },
          {
            "id": 503,
            "name": "Bernoulli's Equation (Pitot Tube)",
            "question_count": 0
          },
          {
            "id": 504,
            "name": "Surface Tension",
            "question_count": 1
          },
          {
            "id": 979,
            "name": "Hydrostatic Pressure, Pascal's Law & Buoyancy",
            "question_count": 5
          },
          {
            "id": 980,
            "name": "Equation of Continuity & Streamline Flow",
            "question_count": 2
          },
          {
            "id": 981,
            "name": "Bernoulli's Equation, Venturimeter & Torricelli's Law",
            "question_count": 3
          },
          {
            "id": 982,
            "name": "Viscosity, Stokes' Law & Terminal Velocity",
            "question_count": 5
          },
          {
            "id": 983,
            "name": "Surface Tension, Surface Energy & Work in Droplets",
            "question_count": 2
          },
          {
            "id": 984,
            "name": "Excess Pressure in Bubbles & Capillary Rise",
            "question_count": 1
          }
        ]
      },
      {
        "id": 93,
        "name": "Thermal Properties of Matter",
        "class_level": 11,
        "order_index": 10,
        "question_count": 30,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 12,
          "hard": 8
        },
        "topics": [
          {
            "id": 541,
            "name": "Heat Transfer (Conduction)",
            "question_count": 4
          },
          {
            "id": 542,
            "name": "Calorimetry (Principle of Calorimetry)",
            "question_count": 3
          },
          {
            "id": 985,
            "name": "Temperature Scales & Thermal Expansion (Linear, Area, Volume)",
            "question_count": 5
          },
          {
            "id": 986,
            "name": "Calorimetry (Principle of Calorimetry & Specific Heat)",
            "question_count": 2
          },
          {
            "id": 987,
            "name": "Change of State & Latent Heat",
            "question_count": 4
          },
          {
            "id": 988,
            "name": "Heat Transfer (Conduction & Thermal Resistance in Series/Parallel)",
            "question_count": 1
          },
          {
            "id": 989,
            "name": "Radiation, Stefan-Boltzmann Law, Wien's Law & Newton's Law of Cooling",
            "question_count": 11
          }
        ]
      },
      {
        "id": 8,
        "name": "Thermodynamics",
        "class_level": 11,
        "order_index": 11,
        "question_count": 36,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 17,
          "medium": 11,
          "hard": 8
        },
        "topics": [
          {
            "id": 543,
            "name": "Thermodynamic State Variables",
            "question_count": 11
          },
          {
            "id": 544,
            "name": "Thermodynamic Processes (Adiabatic)",
            "question_count": 2
          },
          {
            "id": 545,
            "name": "Carnot's Engine",
            "question_count": 2
          },
          {
            "id": 546,
            "name": "Internal Energy",
            "question_count": 1
          },
          {
            "id": 547,
            "name": "First Law of Thermodynamics",
            "question_count": 1
          },
          {
            "id": 548,
            "name": "Work Done (P-V Curve)",
            "question_count": 1
          },
          {
            "id": 990,
            "name": "Thermal Equilibrium, Zeroth Law & Thermodynamic State Variables",
            "question_count": 1
          },
          {
            "id": 991,
            "name": "Internal Energy & First Law of Thermodynamics",
            "question_count": 1
          },
          {
            "id": 992,
            "name": "Work Done (P-V Curve & Indicator Diagrams)",
            "question_count": 2
          },
          {
            "id": 993,
            "name": "Thermodynamic Processes (Isothermal, Adiabatic, Isobaric, Isochoric)",
            "question_count": 5
          },
          {
            "id": 994,
            "name": "Second Law of Thermodynamics & Heat Engines",
            "question_count": 1
          },
          {
            "id": 995,
            "name": "Carnot's Engine & Refrigerator (Efficiency & COP)",
            "question_count": 8
          }
        ]
      },
      {
        "id": 84,
        "name": "Kinetic Theory",
        "class_level": 11,
        "order_index": 12,
        "question_count": 30,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 12,
          "hard": 8
        },
        "topics": [
          {
            "id": 486,
            "name": "Mean Free Path",
            "question_count": 3
          },
          {
            "id": 487,
            "name": "Average Kinetic Energy of Gas Molecule",
            "question_count": 2
          },
          {
            "id": 488,
            "name": "RMS Speed",
            "question_count": 4
          },
          {
            "id": 489,
            "name": "Ideal Gas Equation",
            "question_count": 6
          },
          {
            "id": 490,
            "name": "Mean Square Speed",
            "question_count": 1
          },
          {
            "id": 491,
            "name": "Charles' Law",
            "question_count": 2
          },
          {
            "id": 492,
            "name": "Kinetic Theory of an Ideal Gas",
            "question_count": 1
          },
          {
            "id": 996,
            "name": "Ideal Gas Equation & Gas Laws (Boyle, Charles, Dalton)",
            "question_count": 0
          },
          {
            "id": 997,
            "name": "Kinetic Theory of an Ideal Gas & Pressure Relation",
            "question_count": 0
          },
          {
            "id": 998,
            "name": "RMS Speed, Average Speed & Most Probable Speed",
            "question_count": 1
          },
          {
            "id": 999,
            "name": "Average Kinetic Energy & Temperature",
            "question_count": 3
          },
          {
            "id": 1000,
            "name": "Degrees of Freedom, Law of Equipartition & Specific Heats (Cp, Cv, gamma)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 90,
        "name": "Oscillations",
        "class_level": 11,
        "order_index": 13,
        "question_count": 30,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 12,
          "hard": 8
        },
        "topics": [
          {
            "id": 526,
            "name": "Simple Harmonic Motion (Phase)",
            "question_count": 3
          },
          {
            "id": 527,
            "name": "Oscillations Due to a Spring",
            "question_count": 4
          },
          {
            "id": 528,
            "name": "Energy in SHM",
            "question_count": 2
          },
          {
            "id": 529,
            "name": "The Simple Pendulum",
            "question_count": 1
          },
          {
            "id": 530,
            "name": "Velocity and Acceleration in SHM",
            "question_count": 3
          },
          {
            "id": 531,
            "name": "SHM (Time Period and Frequency)",
            "question_count": 3
          },
          {
            "id": 1001,
            "name": "Simple Harmonic Motion (Equation, Phase & Amplitude)",
            "question_count": 2
          },
          {
            "id": 1002,
            "name": "Velocity, Acceleration & Force Law in SHM",
            "question_count": 3
          },
          {
            "id": 1003,
            "name": "Energy in SHM (Kinetic, Potential & Total)",
            "question_count": 1
          },
          {
            "id": 1004,
            "name": "Oscillations Due to a Spring (Series & Parallel Springs)",
            "question_count": 2
          },
          {
            "id": 1005,
            "name": "The Simple Pendulum & Time Period",
            "question_count": 3
          },
          {
            "id": 1006,
            "name": "Superposition of SHMs & Damped / Forced Oscillations",
            "question_count": 3
          }
        ]
      },
      {
        "id": 94,
        "name": "Waves",
        "class_level": 11,
        "order_index": 14,
        "question_count": 33,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 11,
          "medium": 14,
          "hard": 8
        },
        "topics": [
          {
            "id": 1007,
            "name": "Transverse & Longitudinal Waves (Progressive Wave Equation)",
            "question_count": 4
          },
          {
            "id": 1008,
            "name": "Speed of Transverse Wave on String & Sound in Gases (Newton/Laplace)",
            "question_count": 4
          },
          {
            "id": 1009,
            "name": "Principle of Superposition, Reflection & Phase Change",
            "question_count": 2
          },
          {
            "id": 1010,
            "name": "Standing Waves on Strings & Harmonics",
            "question_count": 4
          },
          {
            "id": 1011,
            "name": "Organ Pipes (Open & Closed) & Resonance Tube",
            "question_count": 10
          },
          {
            "id": 1012,
            "name": "Beats & Doppler Concept Basics",
            "question_count": 9
          }
        ]
      },
      {
        "id": 80,
        "name": "Electric Charges and Fields",
        "class_level": 12,
        "order_index": 15,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 470,
            "name": "Electric Field",
            "question_count": 2
          },
          {
            "id": 471,
            "name": "Dipole in Non-Uniform External Field",
            "question_count": 2
          },
          {
            "id": 472,
            "name": "Electric Dipole (Axis)",
            "question_count": 2
          },
          {
            "id": 473,
            "name": "Electric Flux",
            "question_count": 2
          },
          {
            "id": 474,
            "name": "Charging Methods (Induction, Friction, Conduction)",
            "question_count": 1
          },
          {
            "id": 1013,
            "name": "Charging Methods & Quantization / Conservation of Charge",
            "question_count": 3
          },
          {
            "id": 1014,
            "name": "Coulomb's Law & Principle of Superposition",
            "question_count": 4
          },
          {
            "id": 1015,
            "name": "Electric Field & Electric Field Lines",
            "question_count": 3
          },
          {
            "id": 1016,
            "name": "Electric Dipole (Axial, Equatorial Field & Torque in Uniform/Non-Uniform Field)",
            "question_count": 5
          },
          {
            "id": 1017,
            "name": "Electric Flux & Gauss's Law Applications",
            "question_count": 4
          }
        ]
      },
      {
        "id": 83,
        "name": "Electrostatic Potential and Capacitance",
        "class_level": 12,
        "order_index": 16,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 1018,
            "name": "Electrostatic Potential, Potential Difference & Point Charge / Shell",
            "question_count": 5
          },
          {
            "id": 1019,
            "name": "Potential & Potential Energy of Electric Dipole & System of Charges",
            "question_count": 3
          },
          {
            "id": 1020,
            "name": "Equipotential Surfaces & Relation Between E and V",
            "question_count": 6
          },
          {
            "id": 1021,
            "name": "Conductors, Electrostatic Shielding & Dielectrics",
            "question_count": 2
          },
          {
            "id": 1022,
            "name": "Parallel Plate Capacitor & Effect of Dielectric Slab",
            "question_count": 7
          },
          {
            "id": 1023,
            "name": "Combination of Capacitors (Series/Parallel), Common Potential & Energy Stored",
            "question_count": 5
          }
        ]
      },
      {
        "id": 12,
        "name": "Current Electricity",
        "class_level": 12,
        "order_index": 17,
        "question_count": 42,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 16,
          "medium": 18,
          "hard": 8
        },
        "topics": [
          {
            "id": 64,
            "name": "Potentiometer",
            "question_count": 6
          },
          {
            "id": 453,
            "name": "Electrical Resistance (Temperature Dependence & Resistivity)",
            "question_count": 7
          },
          {
            "id": 454,
            "name": "Colour Coding of Resistances",
            "question_count": 2
          },
          {
            "id": 455,
            "name": "Electric Current (Mobility)",
            "question_count": 2
          },
          {
            "id": 456,
            "name": "Electric Current (Drift Velocity)",
            "question_count": 2
          },
          {
            "id": 457,
            "name": "Meter Bridge",
            "question_count": 1
          },
          {
            "id": 458,
            "name": "Current Density",
            "question_count": 3
          },
          {
            "id": 459,
            "name": "Resistivity & Conductivity",
            "question_count": 2
          },
          {
            "id": 460,
            "name": "Combination of Resistors (Series and Parallel)",
            "question_count": 3
          },
          {
            "id": 461,
            "name": "Equivalent Resistance (Complex Circuits)",
            "question_count": 1
          },
          {
            "id": 462,
            "name": "Electrical Energy/Power",
            "question_count": 5
          },
          {
            "id": 463,
            "name": "Wheatstone Bridge",
            "question_count": 2
          },
          {
            "id": 464,
            "name": "Kirchhoff's Rules (Loop Rule)",
            "question_count": 1
          },
          {
            "id": 465,
            "name": "Heating Effect of Current",
            "question_count": 2
          },
          {
            "id": 466,
            "name": "Electric Current (Equation)",
            "question_count": 1
          },
          {
            "id": 467,
            "name": "Emf of Cell (Equivalent Emf/Internal Resistance)",
            "question_count": 1
          },
          {
            "id": 468,
            "name": "Voltage Division and Current Division Rule",
            "question_count": 1
          }
        ]
      },
      {
        "id": 88,
        "name": "Moving Charges and Magnetism",
        "class_level": 12,
        "order_index": 18,
        "question_count": 36,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 18,
          "hard": 8
        },
        "topics": [
          {
            "id": 509,
            "name": "Solenoid and Toroid",
            "question_count": 3
          },
          {
            "id": 510,
            "name": "Magnetic Force (Direction and Properties)",
            "question_count": 3
          },
          {
            "id": 511,
            "name": "Magnetic Field (Thin Straight Conductor)",
            "question_count": 2
          },
          {
            "id": 512,
            "name": "Current Loop as Magnetic Dipole",
            "question_count": 4
          },
          {
            "id": 513,
            "name": "Biot-Savart Law",
            "question_count": 2
          },
          {
            "id": 514,
            "name": "Ampere's Circuital Law",
            "question_count": 3
          },
          {
            "id": 515,
            "name": "Magnetic Field at Centre of Circular Arc",
            "question_count": 1
          },
          {
            "id": 516,
            "name": "Magnetic Force on Current-Carrying Conductor",
            "question_count": 2
          },
          {
            "id": 517,
            "name": "Velocity Selector, Cyclotron",
            "question_count": 3
          },
          {
            "id": 1024,
            "name": "Motion of Charged Particle in Magnetic & Crossed Fields",
            "question_count": 3
          },
          {
            "id": 1025,
            "name": "Biot-Savart Law & Circular Loop / Arc Field",
            "question_count": 4
          },
          {
            "id": 1026,
            "name": "Force Between Parallel Current-Carrying Conductors",
            "question_count": 2
          },
          {
            "id": 1027,
            "name": "Current Loop as Magnetic Dipole & Moving Coil Galvanometer (Ammeter/Voltmeter)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 85,
        "name": "Magnetism and Matter",
        "class_level": 12,
        "order_index": 19,
        "question_count": 27,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 7
        },
        "topics": [
          {
            "id": 493,
            "name": "Magnetic Susceptibility",
            "question_count": 3
          },
          {
            "id": 494,
            "name": "Magnetic Permeability",
            "question_count": 3
          },
          {
            "id": 495,
            "name": "Magnetism and Gauss's Law",
            "question_count": 3
          },
          {
            "id": 496,
            "name": "Diamagnetism, Paramagnetism, Ferromagnetism",
            "question_count": 3
          },
          {
            "id": 497,
            "name": "Bar Magnet (Angular SHM, Tangent Law)",
            "question_count": 4
          },
          {
            "id": 498,
            "name": "Bar Magnet (Magnetic Dipole Moment, Field)",
            "question_count": 3
          },
          {
            "id": 1028,
            "name": "Bar Magnet (Magnetic Dipole Moment, Field & Torque)",
            "question_count": 3
          },
          {
            "id": 1029,
            "name": "Magnetic Intensity, Magnetic Susceptibility & Permeability",
            "question_count": 3
          },
          {
            "id": 1030,
            "name": "Diamagnetism, Paramagnetism, Ferromagnetism & Curie Law",
            "question_count": 2
          }
        ]
      },
      {
        "id": 81,
        "name": "Electromagnetic Induction",
        "class_level": 12,
        "order_index": 20,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 475,
            "name": "Mutual Inductance (Coaxial Solenoids)",
            "question_count": 4
          },
          {
            "id": 476,
            "name": "Magnetic Flux",
            "question_count": 5
          },
          {
            "id": 477,
            "name": "Faraday's Law (Lenz's Law)",
            "question_count": 5
          },
          {
            "id": 478,
            "name": "Inductor (Energy Stored)",
            "question_count": 4
          },
          {
            "id": 479,
            "name": "Self-Inductance",
            "question_count": 3
          },
          {
            "id": 1031,
            "name": "Motional EMF & Induced Electric Field",
            "question_count": 4
          },
          {
            "id": 1032,
            "name": "Mutual Inductance (Coaxial Solenoids) & AC Generator",
            "question_count": 3
          }
        ]
      },
      {
        "id": 77,
        "name": "Alternating Current",
        "class_level": 12,
        "order_index": 21,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 14,
          "hard": 8
        },
        "topics": [
          {
            "id": 444,
            "name": "AC Voltage on Inductor and Capacitor",
            "question_count": 2
          },
          {
            "id": 445,
            "name": "Power Factor in AC Circuits",
            "question_count": 3
          },
          {
            "id": 446,
            "name": "LCR Circuit (Impedance Variation)",
            "question_count": 1
          },
          {
            "id": 447,
            "name": "Transformers",
            "question_count": 4
          },
          {
            "id": 448,
            "name": "RMS Value of AC",
            "question_count": 3
          },
          {
            "id": 449,
            "name": "LCR Circuit (Phasor Diagram)",
            "question_count": 1
          },
          {
            "id": 450,
            "name": "Reactance of Capacitive Circuit",
            "question_count": 2
          },
          {
            "id": 451,
            "name": "LCR Circuit (Phase Relationship)",
            "question_count": 3
          },
          {
            "id": 1033,
            "name": "RMS & Average Value of AC",
            "question_count": 2
          },
          {
            "id": 1034,
            "name": "AC Voltage on Resistor, Inductor & Capacitor (Reactance)",
            "question_count": 2
          },
          {
            "id": 1035,
            "name": "LCR Circuit (Phasor Diagram & Phase Relationship)",
            "question_count": 0
          },
          {
            "id": 1036,
            "name": "LCR Circuit (Impedance & Series Resonance)",
            "question_count": 5
          },
          {
            "id": 1037,
            "name": "Power Factor & Wattless Current in AC Circuits",
            "question_count": 2
          },
          {
            "id": 1038,
            "name": "LC Oscillations & Transformers",
            "question_count": 2
          }
        ]
      },
      {
        "id": 82,
        "name": "Electromagnetic Waves",
        "class_level": 12,
        "order_index": 22,
        "question_count": 31,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 13,
          "hard": 8
        },
        "topics": [
          {
            "id": 480,
            "name": "Relation Between E, B and Speed of Light",
            "question_count": 6
          },
          {
            "id": 481,
            "name": "Intensity of EM Wave",
            "question_count": 2
          },
          {
            "id": 482,
            "name": "EM Spectrum (Microwaves)",
            "question_count": 3
          },
          {
            "id": 483,
            "name": "Characteristics of EM Waves",
            "question_count": 2
          },
          {
            "id": 484,
            "name": "Displacement Current",
            "question_count": 4
          },
          {
            "id": 1039,
            "name": "Displacement Current & Maxwell-Ampere Law",
            "question_count": 3
          },
          {
            "id": 1040,
            "name": "Characteristics of EM Waves (Transverse Nature & Phase)",
            "question_count": 2
          },
          {
            "id": 1041,
            "name": "Energy Density, Intensity & Radiation Pressure of EM Wave",
            "question_count": 5
          },
          {
            "id": 1042,
            "name": "Electromagnetic Spectrum (Radio to Gamma Waves & Uses)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 91,
        "name": "Ray Optics and Optical Instruments",
        "class_level": 12,
        "order_index": 23,
        "question_count": 43,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 12,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 1043,
            "name": "Reflection & Spherical Mirrors (Mirror Formula & Magnification)",
            "question_count": 7
          },
          {
            "id": 1044,
            "name": "Refraction, Snell's Law & Apparent Depth",
            "question_count": 3
          },
          {
            "id": 1045,
            "name": "Total Internal Reflection (Critical Angle & Optical Fibres)",
            "question_count": 4
          },
          {
            "id": 1046,
            "name": "Refraction at Spherical Surfaces & Lens Maker's Formula",
            "question_count": 2
          },
          {
            "id": 1047,
            "name": "Thin Lens Formula, Power & Combination of Lenses/Mirror",
            "question_count": 9
          },
          {
            "id": 1048,
            "name": "Prism Refraction, Minimum Deviation & Dispersion",
            "question_count": 12
          },
          {
            "id": 1049,
            "name": "Optical Instruments (Simple/Compound Microscope & Telescope)",
            "question_count": 6
          }
        ]
      },
      {
        "id": 95,
        "name": "Wave Optics",
        "class_level": 12,
        "order_index": 24,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 15,
          "hard": 7
        },
        "topics": [
          {
            "id": 550,
            "name": "Polarisation by Reflection (Brewster's Law)",
            "question_count": 2
          },
          {
            "id": 551,
            "name": "Interference (YDSE - Positions of Fringes)",
            "question_count": 3
          },
          {
            "id": 552,
            "name": "YDSE Fringe Width",
            "question_count": 4
          },
          {
            "id": 553,
            "name": "Interference (YDSE - Shape of Fringes)",
            "question_count": 1
          },
          {
            "id": 1050,
            "name": "Huygens' Principle & Reflection/Refraction of Plane Waves",
            "question_count": 2
          },
          {
            "id": 1051,
            "name": "Coherent Sources & Interference (Intensity & Phase Difference)",
            "question_count": 5
          },
          {
            "id": 1052,
            "name": "YDSE (Positions, Fringe Width & Shape of Fringes)",
            "question_count": 1
          },
          {
            "id": 1053,
            "name": "Diffraction at Single Slit & Resolving Power",
            "question_count": 11
          },
          {
            "id": 1054,
            "name": "Polarisation by Reflection (Brewster's Law & Malus Law)",
            "question_count": 3
          }
        ]
      },
      {
        "id": 79,
        "name": "Dual Nature of Radiation and Matter",
        "class_level": 12,
        "order_index": 25,
        "question_count": 30,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 12,
          "hard": 8
        },
        "topics": [
          {
            "id": 1055,
            "name": "Electron Emission & Particle Nature of Light (Photons)",
            "question_count": 4
          },
          {
            "id": 1056,
            "name": "Experimental Photoelectric Effect (Photocurrent & Stopping Potential)",
            "question_count": 3
          },
          {
            "id": 1057,
            "name": "Einstein's Photoelectric Equation & Work Function Graphs",
            "question_count": 9
          },
          {
            "id": 1058,
            "name": "de Broglie Wavelength & Matter Waves (Charged Particles & Potentials)",
            "question_count": 14
          }
        ]
      },
      {
        "id": 76,
        "name": "Atoms",
        "class_level": 12,
        "order_index": 26,
        "question_count": 36,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 18,
          "hard": 8
        },
        "topics": [
          {
            "id": 437,
            "name": "Bohr Model (Failure of Bohr's Theory)",
            "question_count": 13
          },
          {
            "id": 438,
            "name": "Bohr Model (Energy of Electron in nth Orbit)",
            "question_count": 3
          },
          {
            "id": 439,
            "name": "Hydrogen Spectrum",
            "question_count": 3
          },
          {
            "id": 440,
            "name": "X-Rays (Properties)",
            "question_count": 1
          },
          {
            "id": 441,
            "name": "Bohr Model (Radius in nth Orbit)",
            "question_count": 3
          },
          {
            "id": 442,
            "name": "Thomson Model",
            "question_count": 1
          },
          {
            "id": 443,
            "name": "de-Broglie's Explanation of Bohr's Quantization",
            "question_count": 2
          },
          {
            "id": 1059,
            "name": "Thomson & Rutherford Alpha-Scattering Nuclear Model",
            "question_count": 2
          },
          {
            "id": 1060,
            "name": "Bohr Model (Postulates, Radius & Velocity in nth Orbit)",
            "question_count": 1
          },
          {
            "id": 1061,
            "name": "Bohr Model (Energy of Electron, Excitation & Ionisation)",
            "question_count": 3
          },
          {
            "id": 1062,
            "name": "Hydrogen Spectrum (Lyman, Balmer, Paschen Series)",
            "question_count": 4
          },
          {
            "id": 1063,
            "name": "de-Broglie's Explanation of Bohr's Quantization & Limitations",
            "question_count": 0
          }
        ]
      },
      {
        "id": 89,
        "name": "Nuclei",
        "class_level": 12,
        "order_index": 27,
        "question_count": 31,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 13,
          "hard": 8
        },
        "topics": [
          {
            "id": 518,
            "name": "Mass-Energy and Nuclear Binding Energy",
            "question_count": 3
          },
          {
            "id": 519,
            "name": "Nuclear Energy (Fission)",
            "question_count": 1
          },
          {
            "id": 520,
            "name": "Atomic Masses (Electron Volt)",
            "question_count": 2
          },
          {
            "id": 521,
            "name": "Radioactivity (Alpha/Beta Decay)",
            "question_count": 2
          },
          {
            "id": 522,
            "name": "Radioactivity (Half-Life/Mean-Life)",
            "question_count": 1
          },
          {
            "id": 523,
            "name": "Composition of Nucleus",
            "question_count": 3
          },
          {
            "id": 524,
            "name": "Nuclear Density",
            "question_count": 1
          },
          {
            "id": 525,
            "name": "Nuclear Energy (Chain Reaction)",
            "question_count": 0
          },
          {
            "id": 1064,
            "name": "Composition, Size & Nuclear Density",
            "question_count": 5
          },
          {
            "id": 1065,
            "name": "Mass-Energy Equivalence & Nuclear Binding Energy Curve",
            "question_count": 1
          },
          {
            "id": 1066,
            "name": "Nuclear Force & Stability",
            "question_count": 1
          },
          {
            "id": 1067,
            "name": "Radioactivity (Alpha/Beta/Gamma Decay & Decay Law)",
            "question_count": 3
          },
          {
            "id": 1068,
            "name": "Half-Life, Mean-Life & Activity Calculations",
            "question_count": 7
          },
          {
            "id": 1069,
            "name": "Nuclear Energy (Fission, Fusion & Chain Reaction)",
            "question_count": 1
          }
        ]
      },
      {
        "id": 92,
        "name": "Semiconductor Electronics",
        "class_level": 12,
        "order_index": 28,
        "question_count": 30,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 12,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 533,
            "name": "P-N Junction (Forward/Reverse Bias)",
            "question_count": 2
          },
          {
            "id": 534,
            "name": "Transistor Configurations",
            "question_count": 6
          },
          {
            "id": 535,
            "name": "Digital Electronics and Logic Gates",
            "question_count": 2
          },
          {
            "id": 536,
            "name": "P-N Junction Formation",
            "question_count": 2
          },
          {
            "id": 537,
            "name": "Zener Diode",
            "question_count": 3
          },
          {
            "id": 538,
            "name": "Junction Diode as Rectifier",
            "question_count": 1
          },
          {
            "id": 539,
            "name": "Semiconductor Diode",
            "question_count": 1
          },
          {
            "id": 540,
            "name": "Photo Diode, LED, Solar Cell",
            "question_count": 0
          },
          {
            "id": 1070,
            "name": "Energy Bands (Conductors, Insulators & Intrinsic/Extrinsic Semiconductors)",
            "question_count": 6
          },
          {
            "id": 1071,
            "name": "P-N Junction Formation (Depletion Layer & Barrier Potential)",
            "question_count": 2
          },
          {
            "id": 1072,
            "name": "Semiconductor Diode (Forward & Reverse Bias Characteristics)",
            "question_count": 1
          },
          {
            "id": 1073,
            "name": "Junction Diode as Half-Wave & Full-Wave Rectifier",
            "question_count": 3
          },
          {
            "id": 1074,
            "name": "Special Purpose Diodes (Zener Diode, Photodiode, LED, Solar Cell)",
            "question_count": 0
          },
          {
            "id": 1075,
            "name": "Digital Electronics and Logic Gates (AND, OR, NOT, NAND, NOR)",
            "question_count": 1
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
        "class_level": 11,
        "order_index": 1,
        "question_count": 57,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 20,
          "medium": 29,
          "hard": 8
        },
        "topics": [
          {
            "id": 630,
            "name": "Atoms and Molecules",
            "question_count": 12
          },
          {
            "id": 632,
            "name": "Concentration Terms & Application",
            "question_count": 2
          },
          {
            "id": 634,
            "name": "Mole Concept",
            "question_count": 6
          },
          {
            "id": 635,
            "name": "Dalton's Atomic Theory",
            "question_count": 1
          },
          {
            "id": 679,
            "name": "Empirical and Molecular Formula",
            "question_count": 2
          },
          {
            "id": 680,
            "name": "Stoichiometry and Stoichiometric Calculations",
            "question_count": 12
          },
          {
            "id": 1076,
            "name": "Laws of Chemical Combination & Dalton's Atomic Theory",
            "question_count": 1
          },
          {
            "id": 1077,
            "name": "Atomic/Molecular Mass & Mole Concept",
            "question_count": 5
          },
          {
            "id": 1078,
            "name": "Percentage Composition, Empirical and Molecular Formula",
            "question_count": 6
          },
          {
            "id": 1079,
            "name": "Stoichiometry and Stoichiometric Calculations (Limiting Reagent)",
            "question_count": 5
          },
          {
            "id": 1080,
            "name": "Concentration Terms (Molarity, Molality, Mole Fraction & Normality)",
            "question_count": 5
          }
        ]
      },
      {
        "id": 98,
        "name": "Structure of Atom",
        "class_level": 11,
        "order_index": 2,
        "question_count": 45,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 18,
          "medium": 19,
          "hard": 8
        },
        "topics": [
          {
            "id": 564,
            "name": "Bohr's Model For Hydrogen Atom",
            "question_count": 2
          },
          {
            "id": 565,
            "name": "Quantum Mechanical Model",
            "question_count": 3
          },
          {
            "id": 566,
            "name": "Atomic Terms and Quantum Numbers",
            "question_count": 9
          },
          {
            "id": 1081,
            "name": "Subatomic Particles, Isotopes, Isobars & Electromagnetic Spectrum",
            "question_count": 4
          },
          {
            "id": 1082,
            "name": "Photoelectric Effect & Atomic Line Spectra of Hydrogen",
            "question_count": 2
          },
          {
            "id": 1083,
            "name": "Bohr's Model For Hydrogen Atom (Radius, Energy & Limitations)",
            "question_count": 9
          },
          {
            "id": 1084,
            "name": "de Broglie Wavelength & Heisenberg Uncertainty Principle",
            "question_count": 2
          },
          {
            "id": 1085,
            "name": "Quantum Mechanical Model, Quantum Numbers & Shapes of Orbitals",
            "question_count": 8
          },
          {
            "id": 1086,
            "name": "Electronic Configuration (Aufbau, Pauli, Hund & Half-Filled Stability)",
            "question_count": 6
          }
        ]
      },
      {
        "id": 101,
        "name": "Classification of Elements and Periodicity in Properties",
        "class_level": 11,
        "order_index": 3,
        "question_count": 44,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 18,
          "medium": 18,
          "hard": 8
        },
        "topics": [
          {
            "id": 586,
            "name": "Nomenclature of Elements",
            "question_count": 4
          },
          {
            "id": 587,
            "name": "Periodic Properties",
            "question_count": 4
          },
          {
            "id": 588,
            "name": "Electronic Configuration",
            "question_count": 3
          },
          {
            "id": 1087,
            "name": "Modern Periodic Law & IUPAC Nomenclature (Z > 100)",
            "question_count": 8
          },
          {
            "id": 1088,
            "name": "Electronic Configuration & s, p, d, f-Block Classification",
            "question_count": 5
          },
          {
            "id": 1089,
            "name": "Periodic Trends in Atomic, Ionic & Isoelectronic Radii",
            "question_count": 7
          },
          {
            "id": 1090,
            "name": "Ionisation Enthalpy & Successive IE Exceptions",
            "question_count": 5
          },
          {
            "id": 1091,
            "name": "Electron Gain Enthalpy & Electronegativity",
            "question_count": 4
          },
          {
            "id": 1092,
            "name": "Valency, Diagonal Relationship & Acid-Base Nature of Oxides",
            "question_count": 4
          }
        ]
      },
      {
        "id": 100,
        "name": "Chemical Bonding and Molecular Structure",
        "class_level": 11,
        "order_index": 4,
        "question_count": 80,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 23,
          "medium": 49,
          "hard": 8
        },
        "topics": [
          {
            "id": 574,
            "name": "Bond Parameters",
            "question_count": 6
          },
          {
            "id": 575,
            "name": "Dipole Moment",
            "question_count": 9
          },
          {
            "id": 576,
            "name": "Kossel-Lewis Approach",
            "question_count": 1
          },
          {
            "id": 577,
            "name": "VSEPR Theory",
            "question_count": 7
          },
          {
            "id": 578,
            "name": "Hybridisation",
            "question_count": 1
          },
          {
            "id": 579,
            "name": "Hydrogen Bonds",
            "question_count": 1
          },
          {
            "id": 580,
            "name": "Molecular Orbital Theory",
            "question_count": 1
          },
          {
            "id": 1093,
            "name": "Kossel-Lewis Approach, Octet Rule & Formal Charge",
            "question_count": 7
          },
          {
            "id": 1094,
            "name": "Ionic Bond, Lattice Enthalpy & Fajan's Rules",
            "question_count": 0
          },
          {
            "id": 1095,
            "name": "Bond Parameters (Bond Length, Angle, Energy & Resonance)",
            "question_count": 2
          },
          {
            "id": 1096,
            "name": "VSEPR Theory & Geometry/Shapes of Molecules",
            "question_count": 12
          },
          {
            "id": 1097,
            "name": "Valence Bond Theory & Hybridisation (sp to sp3d2)",
            "question_count": 10
          },
          {
            "id": 1098,
            "name": "Molecular Orbital Theory (Bond Order & Magnetic Character)",
            "question_count": 15
          },
          {
            "id": 1099,
            "name": "Dipole Moment & Hydrogen Bonding (Inter/Intramolecular)",
            "question_count": 8
          }
        ]
      },
      {
        "id": 24,
        "name": "Thermodynamics",
        "class_level": 11,
        "order_index": 5,
        "question_count": 31,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 13,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 643,
            "name": "Thermodynamic Processes",
            "question_count": 2
          },
          {
            "id": 645,
            "name": "Enthalpy Change",
            "question_count": 1
          },
          {
            "id": 646,
            "name": "Pressure-Volume Work",
            "question_count": 2
          },
          {
            "id": 647,
            "name": "Gibbs Energy Change",
            "question_count": 1
          },
          {
            "id": 684,
            "name": "Expansion or Contraction of a Gas",
            "question_count": 1
          },
          {
            "id": 686,
            "name": "Heat of Reaction (Constant Pressure vs Volume)",
            "question_count": 0
          },
          {
            "id": 687,
            "name": "Bomb Calorimeter (dU and dH)",
            "question_count": 0
          },
          {
            "id": 1100,
            "name": "Thermodynamic Terms, State Functions & Extensive/Intensive Properties",
            "question_count": 2
          },
          {
            "id": 1101,
            "name": "First Law, Pressure-Volume Work & Expansion of Gas",
            "question_count": 3
          },
          {
            "id": 1102,
            "name": "Enthalpy Change, Heat of Reaction (Delta H vs Delta U) & Bomb Calorimeter",
            "question_count": 2
          },
          {
            "id": 1103,
            "name": "Hess's Law & Bond/Combustion/Lattice Enthalpies",
            "question_count": 4
          },
          {
            "id": 1104,
            "name": "Spontaneity, Entropy & Second Law",
            "question_count": 12
          },
          {
            "id": 1105,
            "name": "Gibbs Energy Change & Equilibrium Constant Relation",
            "question_count": 1
          }
        ]
      },
      {
        "id": 25,
        "name": "Equilibrium",
        "class_level": 11,
        "order_index": 6,
        "question_count": 61,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 20,
          "medium": 33,
          "hard": 8
        },
        "topics": [
          {
            "id": 605,
            "name": "Equilibrium Constant",
            "question_count": 5
          },
          {
            "id": 607,
            "name": "pH Calculation",
            "question_count": 2
          },
          {
            "id": 608,
            "name": "Le Chatelier's Principle",
            "question_count": 0
          },
          {
            "id": 667,
            "name": "Solubility and Solubility Product",
            "question_count": 12
          },
          {
            "id": 668,
            "name": "Relationship Between K, Q and Gibbs Free Energy",
            "question_count": 5
          },
          {
            "id": 670,
            "name": "Application of Equilibrium Constant",
            "question_count": 2
          },
          {
            "id": 671,
            "name": "Equilibrium Constant of Various Equilibrium",
            "question_count": 3
          },
          {
            "id": 1106,
            "name": "Physical & Chemical Equilibrium, Kp vs Kc",
            "question_count": 3
          },
          {
            "id": 1107,
            "name": "Application of Equilibrium Constant & Relationship Between K, Q and Delta G",
            "question_count": 1
          },
          {
            "id": 1108,
            "name": "Le Chatelier's Principle (Concentration, Pressure, Temperature)",
            "question_count": 2
          },
          {
            "id": 1109,
            "name": "Acids, Bases & Ionisation Concepts (Arrhenius, Bronsted, Lewis)",
            "question_count": 12
          },
          {
            "id": 1110,
            "name": "pH Calculation (Strong/Weak Acids, Polyprotic & Mixtures)",
            "question_count": 4
          },
          {
            "id": 1111,
            "name": "Buffer Solutions & Salt Hydrolysis",
            "question_count": 6
          },
          {
            "id": 1112,
            "name": "Solubility and Solubility Product (Common Ion Effect)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 26,
        "name": "Redox Reactions",
        "class_level": 11,
        "order_index": 7,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 623,
            "name": "Oxidation Number",
            "question_count": 5
          },
          {
            "id": 624,
            "name": "Types of Redox Reaction",
            "question_count": 5
          },
          {
            "id": 625,
            "name": "Balancing of Redox Reaction",
            "question_count": 0
          },
          {
            "id": 1113,
            "name": "Classical & Electronic Concepts of Oxidation-Reduction",
            "question_count": 4
          },
          {
            "id": 1114,
            "name": "Oxidation Number & Rules (Paradox Cases: H2SO5, CrO5, S4O6^2-)",
            "question_count": 5
          },
          {
            "id": 1115,
            "name": "Types of Redox Reaction (Disproportionation & Comproportionation)",
            "question_count": 3
          },
          {
            "id": 1116,
            "name": "Balancing of Redox Reactions (Oxidation Number & Ion-Electron Method)",
            "question_count": 4
          },
          {
            "id": 1117,
            "name": "Redox Titrations & Electrode Potential Applications",
            "question_count": 2
          }
        ]
      },
      {
        "id": 105,
        "name": "Organic Chemistry: Some Basic Principles and Techniques",
        "class_level": 11,
        "order_index": 8,
        "question_count": 50,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 15,
          "medium": 27,
          "hard": 8
        },
        "topics": [
          {
            "id": 618,
            "name": "Methods of Purification",
            "question_count": 0
          },
          {
            "id": 619,
            "name": "Reaction Intermediate",
            "question_count": 1
          },
          {
            "id": 620,
            "name": "Nomenclature of Organic Compounds",
            "question_count": 0
          },
          {
            "id": 621,
            "name": "Isomerism",
            "question_count": 2
          },
          {
            "id": 622,
            "name": "Qualitative Analysis",
            "question_count": 0
          },
          {
            "id": 1118,
            "name": "Classification & IUPAC Nomenclature of Organic Compounds",
            "question_count": 17
          },
          {
            "id": 1119,
            "name": "Structural & Stereoisomerism Basics",
            "question_count": 5
          },
          {
            "id": 1120,
            "name": "Electronic Effects (Inductive, Resonance, Electromeric & Hyperconjugation)",
            "question_count": 5
          },
          {
            "id": 1121,
            "name": "Reaction Intermediates (Carbocations, Carbanions, Free Radicals & Electrophiles)",
            "question_count": 7
          },
          {
            "id": 1122,
            "name": "Acidity/Basicity Order Using Electronic Effects",
            "question_count": 1
          },
          {
            "id": 1123,
            "name": "Methods of Purification (Distillation, Chromatography, Crystallisation)",
            "question_count": 8
          },
          {
            "id": 1124,
            "name": "Qualitative & Quantitative Analysis (Lassaigne's Test, Dumas, Kjeldahl, Carius)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 28,
        "name": "Hydrocarbons",
        "class_level": 11,
        "order_index": 9,
        "question_count": 34,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 16,
          "hard": 8
        },
        "topics": [
          {
            "id": 613,
            "name": "Chemical Properties of Alkene",
            "question_count": 4
          },
          {
            "id": 614,
            "name": "Preparation of Alkene",
            "question_count": 1
          },
          {
            "id": 615,
            "name": "Preparation of Alkane",
            "question_count": 3
          },
          {
            "id": 616,
            "name": "Aromatic Hydrocarbon",
            "question_count": 1
          },
          {
            "id": 617,
            "name": "Conformations",
            "question_count": 3
          },
          {
            "id": 673,
            "name": "Chemical Properties of Alkane",
            "question_count": 3
          },
          {
            "id": 674,
            "name": "Physical Properties of Alkane",
            "question_count": 1
          },
          {
            "id": 675,
            "name": "Test of Unsaturation of Alkene",
            "question_count": 2
          },
          {
            "id": 1125,
            "name": "Preparation & Physical Properties of Alkanes",
            "question_count": 1
          },
          {
            "id": 1126,
            "name": "Conformations of Ethane & Chemical Properties of Alkanes (Halogenation)",
            "question_count": 1
          },
          {
            "id": 1127,
            "name": "Preparation of Alkenes & Geometrical Isomerism",
            "question_count": 1
          },
          {
            "id": 1128,
            "name": "Chemical Properties of Alkenes (Markovnikov, Peroxide Effect, Ozonolysis, Test)",
            "question_count": 2
          },
          {
            "id": 1129,
            "name": "Preparation & Acidic/Addition Reactions of Alkynes",
            "question_count": 4
          },
          {
            "id": 1130,
            "name": "Aromatic Hydrocarbons (Huckel Rule & Electrophilic Substitution in Benzene)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 30,
        "name": "Solutions",
        "class_level": 12,
        "order_index": 10,
        "question_count": 38,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 21,
          "hard": 7
        },
        "topics": [
          {
            "id": 626,
            "name": "Colligative Properties",
            "question_count": 3
          },
          {
            "id": 628,
            "name": "Vapour Pressure of Liquid Solutions",
            "question_count": 1
          },
          {
            "id": 629,
            "name": "Solubility",
            "question_count": 1
          },
          {
            "id": 677,
            "name": "Ideal and Non-Ideal Solutions",
            "question_count": 4
          },
          {
            "id": 678,
            "name": "Binary Solution",
            "question_count": 2
          },
          {
            "id": 1131,
            "name": "Concentration Expression of Binary Solutions",
            "question_count": 5
          },
          {
            "id": 1132,
            "name": "Solubility of Gases in Liquids & Henry's Law",
            "question_count": 1
          },
          {
            "id": 1133,
            "name": "Vapour Pressure of Liquid Solutions & Raoult's Law",
            "question_count": 4
          },
          {
            "id": 1134,
            "name": "Ideal and Non-Ideal Solutions (Positive/Negative Deviations & Azeotropes)",
            "question_count": 6
          },
          {
            "id": 1135,
            "name": "Colligative Properties (RLVP, Elevation in BP, Depression in FP, Osmotic Pressure)",
            "question_count": 6
          },
          {
            "id": 1136,
            "name": "Abnormal Molar Mass & van't Hoff Factor",
            "question_count": 5
          }
        ]
      },
      {
        "id": 31,
        "name": "Electrochemistry",
        "class_level": 12,
        "order_index": 11,
        "question_count": 37,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 14,
          "medium": 15,
          "hard": 8
        },
        "topics": [
          {
            "id": 164,
            "name": "Electrolysis",
            "question_count": 2
          },
          {
            "id": 599,
            "name": "Faraday's Laws",
            "question_count": 4
          },
          {
            "id": 600,
            "name": "Kohlrausch's Law",
            "question_count": 2
          },
          {
            "id": 601,
            "name": "Conductance and Conductivity",
            "question_count": 1
          },
          {
            "id": 602,
            "name": "Nernst Equation",
            "question_count": 3
          },
          {
            "id": 603,
            "name": "Electrochemical Series",
            "question_count": 3
          },
          {
            "id": 665,
            "name": "Cell Constant",
            "question_count": 1
          },
          {
            "id": 666,
            "name": "Molar Conductivity",
            "question_count": 4
          },
          {
            "id": 1137,
            "name": "Galvanic Cells, Standard Electrode Potential & Electrochemical Series",
            "question_count": 5
          },
          {
            "id": 1138,
            "name": "Nernst Equation & Relation Between EMF and Gibbs Energy",
            "question_count": 4
          },
          {
            "id": 1139,
            "name": "Conductance, Specific/Molar Conductivity & Cell Constant",
            "question_count": 2
          },
          {
            "id": 1140,
            "name": "Variation of Conductivity with Dilution & Kohlrausch's Law",
            "question_count": 2
          },
          {
            "id": 1141,
            "name": "Electrolytic Cells, Products of Electrolysis & Faraday's Laws",
            "question_count": 1
          },
          {
            "id": 1142,
            "name": "Batteries, Fuel Cells & Corrosion",
            "question_count": 3
          }
        ]
      },
      {
        "id": 32,
        "name": "Chemical Kinetics",
        "class_level": 12,
        "order_index": 12,
        "question_count": 41,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 581,
            "name": "Activation Energy",
            "question_count": 1
          },
          {
            "id": 582,
            "name": "Integrated Rate Equations",
            "question_count": 1
          },
          {
            "id": 583,
            "name": "Rate Constant",
            "question_count": 1
          },
          {
            "id": 584,
            "name": "Order of Reaction",
            "question_count": 6
          },
          {
            "id": 653,
            "name": "Experimental Determination of Order",
            "question_count": 1
          },
          {
            "id": 655,
            "name": "Ratio of Rate Constants at Different Temperatures",
            "question_count": 1
          },
          {
            "id": 656,
            "name": "Potential Energy Curve",
            "question_count": 1
          },
          {
            "id": 1143,
            "name": "Rate of Reaction, Rate Law & Molecularity vs Order",
            "question_count": 5
          },
          {
            "id": 1144,
            "name": "Experimental Determination of Order & Rate Constant Units",
            "question_count": 0
          },
          {
            "id": 1145,
            "name": "Integrated Rate Equations & Half-Life (Zero & First Order)",
            "question_count": 10
          },
          {
            "id": 1146,
            "name": "Pseudo-First Order Reactions",
            "question_count": 3
          },
          {
            "id": 1147,
            "name": "Temperature Dependence of Rate & Arrhenius Equation",
            "question_count": 8
          },
          {
            "id": 1148,
            "name": "Activation Energy, Potential Energy Curve & Effect of Catalyst",
            "question_count": 3
          }
        ]
      },
      {
        "id": 103,
        "name": "The d- and f-Block Elements",
        "class_level": 12,
        "order_index": 13,
        "question_count": 59,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 17,
          "medium": 34,
          "hard": 8
        },
        "topics": [
          {
            "id": 595,
            "name": "General Properties of Transition Elements",
            "question_count": 6
          },
          {
            "id": 596,
            "name": "Inner Transition Elements",
            "question_count": 1
          },
          {
            "id": 597,
            "name": "Chemical Properties",
            "question_count": 4
          },
          {
            "id": 598,
            "name": "The Lanthanoids",
            "question_count": 3
          },
          {
            "id": 1149,
            "name": "Electronic Configuration & General Trends (Radii, IE, Melting Point)",
            "question_count": 5
          },
          {
            "id": 1150,
            "name": "Variable Oxidation States, Electrode Potentials & Disproportionation",
            "question_count": 6
          },
          {
            "id": 1151,
            "name": "Magnetic Moment, Coloured Ions, Catalytic & Interstitial Properties",
            "question_count": 6
          },
          {
            "id": 1152,
            "name": "Preparation, Properties & Reactions of K2Cr2O7 and KMnO4",
            "question_count": 6
          },
          {
            "id": 1153,
            "name": "The Lanthanoids (Configuration, Oxidation States & Lanthanoid Contraction)",
            "question_count": 16
          },
          {
            "id": 1154,
            "name": "The Actinoids & Comparison with Lanthanoids",
            "question_count": 6
          }
        ]
      },
      {
        "id": 102,
        "name": "Coordination Compounds",
        "class_level": 12,
        "order_index": 14,
        "question_count": 44,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 13,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 589,
            "name": "Ligand Field Theory",
            "question_count": 1
          },
          {
            "id": 590,
            "name": "Chelation and Denticity",
            "question_count": 1
          },
          {
            "id": 591,
            "name": "Magnetism",
            "question_count": 1
          },
          {
            "id": 593,
            "name": "Isomerism",
            "question_count": 0
          },
          {
            "id": 594,
            "name": "Werner's Theory",
            "question_count": 2
          },
          {
            "id": 658,
            "name": "Nomenclature of Coordination Compounds",
            "question_count": 1
          },
          {
            "id": 660,
            "name": "Stability of Coordination Compounds",
            "question_count": 1
          },
          {
            "id": 661,
            "name": "Isomerism In Coordination Compounds",
            "question_count": 1
          },
          {
            "id": 662,
            "name": "Important Terms in Coordination Compounds",
            "question_count": 1
          },
          {
            "id": 663,
            "name": "Application of Coordination Compounds",
            "question_count": 0
          },
          {
            "id": 1155,
            "name": "Werner's Theory & Important Terms (Denticity, Chelation, Ambidentate Ligands)",
            "question_count": 2
          },
          {
            "id": 1156,
            "name": "IUPAC Nomenclature of Coordination Compounds",
            "question_count": 9
          },
          {
            "id": 1157,
            "name": "Isomerism in Coordination Compounds (Structural & Stereoisomerism)",
            "question_count": 7
          },
          {
            "id": 1158,
            "name": "Valence Bond Theory (Hybridisation & Magnetic Moment)",
            "question_count": 7
          },
          {
            "id": 1159,
            "name": "Crystal / Ligand Field Theory (Octahedral, Tetrahedral, Colour & Spectrochemical Series)",
            "question_count": 7
          },
          {
            "id": 1160,
            "name": "Stability, Metal Carbonyls & Applications of Coordination Compounds",
            "question_count": 3
          }
        ]
      },
      {
        "id": 106,
        "name": "The p-Block Elements",
        "class_level": 12,
        "order_index": 15,
        "question_count": 69,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 27,
          "medium": 34,
          "hard": 8
        },
        "topics": [
          {
            "id": 636,
            "name": "Allotropes of Carbon",
            "question_count": 5
          },
          {
            "id": 637,
            "name": "Group 13 and 14 Elements",
            "question_count": 3
          },
          {
            "id": 638,
            "name": "Group 15 Elements",
            "question_count": 2
          },
          {
            "id": 639,
            "name": "Group 16 Elements",
            "question_count": 4
          },
          {
            "id": 640,
            "name": "Group 17 Elements",
            "question_count": 1
          },
          {
            "id": 641,
            "name": "Group 18 Elements",
            "question_count": 1
          },
          {
            "id": 642,
            "name": "Oxoacids of Sulphur",
            "question_count": 5
          },
          {
            "id": 1161,
            "name": "Group 13 Elements (Boron Family Trends & Inert Pair Effect)",
            "question_count": 14
          },
          {
            "id": 1162,
            "name": "Group 14 Elements & Allotropes of Carbon",
            "question_count": 13
          },
          {
            "id": 1163,
            "name": "Group 15 Elements (Hydrides, Halides & Oxides)",
            "question_count": 5
          },
          {
            "id": 1164,
            "name": "Group 16 Elements & Oxoacids of Sulphur",
            "question_count": 5
          },
          {
            "id": 1165,
            "name": "Group 17 Elements (Halogens, Interhalogens & Oxoacids)",
            "question_count": 6
          },
          {
            "id": 1166,
            "name": "Group 18 Elements (Noble Gases & Xenon Fluorides/Oxides)",
            "question_count": 5
          }
        ]
      },
      {
        "id": 104,
        "name": "Haloalkanes and Haloarenes",
        "class_level": 12,
        "order_index": 16,
        "question_count": 38,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 15,
          "medium": 15,
          "hard": 8
        },
        "topics": [
          {
            "id": 609,
            "name": "Chemical Properties",
            "question_count": 3
          },
          {
            "id": 610,
            "name": "Nucleophilic Substitution Reactions",
            "question_count": 1
          },
          {
            "id": 611,
            "name": "Preparation of Haloalkanes",
            "question_count": 5
          },
          {
            "id": 612,
            "name": "Classification",
            "question_count": 4
          },
          {
            "id": 1167,
            "name": "Classification & Nature of C-X Bond",
            "question_count": 6
          },
          {
            "id": 1168,
            "name": "Preparation of Haloalkanes & Haloarenes (Sandmeyer, Swarts, Finkelstein)",
            "question_count": 5
          },
          {
            "id": 1169,
            "name": "SN1 and SN2 Mechanisms & Stereochemical Aspects (Optical Activity)",
            "question_count": 9
          },
          {
            "id": 1170,
            "name": "Elimination (Dehydrohalogenation / Zaitsev Rule) & Wurtz/Grignard Reactions",
            "question_count": 4
          },
          {
            "id": 1171,
            "name": "Electrophilic & Nucleophilic Substitution in Haloarenes",
            "question_count": 1
          }
        ]
      },
      {
        "id": 96,
        "name": "Alcohols, Phenols and Ethers",
        "class_level": 12,
        "order_index": 17,
        "question_count": 43,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 11,
          "medium": 24,
          "hard": 8
        },
        "topics": [
          {
            "id": 554,
            "name": "Alcohols",
            "question_count": 6
          },
          {
            "id": 555,
            "name": "Phenols",
            "question_count": 3
          },
          {
            "id": 556,
            "name": "Ethers",
            "question_count": 3
          },
          {
            "id": 1172,
            "name": "Preparation of Alcohols (Hydroboration, Grignard, Reduction)",
            "question_count": 5
          },
          {
            "id": 1173,
            "name": "Properties & Distinction Tests of Alcohols (Lucas Test, Dehydration, Oxidation)",
            "question_count": 7
          },
          {
            "id": 1174,
            "name": "Preparation & Acidic Strength of Phenols (Substituent Effects)",
            "question_count": 8
          },
          {
            "id": 1175,
            "name": "Named Reactions of Phenols (Kolbe, Reimer-Tiemann, Nitration, Bromination)",
            "question_count": 4
          },
          {
            "id": 1176,
            "name": "Preparation of Ethers (Williamson Synthesis) & Cleavage with HI",
            "question_count": 7
          }
        ]
      },
      {
        "id": 35,
        "name": "Aldehydes, Ketones and Carboxylic Acids",
        "class_level": 12,
        "order_index": 18,
        "question_count": 50,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 32,
          "hard": 8
        },
        "topics": [
          {
            "id": 557,
            "name": "Chemical Reactions of Aldehydes And Ketones",
            "question_count": 6
          },
          {
            "id": 558,
            "name": "Methods of Preparation",
            "question_count": 2
          },
          {
            "id": 559,
            "name": "Physical Properties",
            "question_count": 6
          },
          {
            "id": 560,
            "name": "Carboxylic Acid",
            "question_count": 7
          },
          {
            "id": 1177,
            "name": "Preparation of Aldehydes & Ketones (Rosenmund, Stephen, Etard, Gattermann-Koch)",
            "question_count": 6
          },
          {
            "id": 1178,
            "name": "Nucleophilic Addition Reactions (HCN, Grignard, Alcohols, NH2-G Derivatives)",
            "question_count": 6
          },
          {
            "id": 1179,
            "name": "Oxidation, Reduction & Distinction Tests (Tollen's, Fehling, Iodoform, Clemmensen, Wolff-Kishner)",
            "question_count": 4
          },
          {
            "id": 1180,
            "name": "Aldol, Cross-Aldol & Cannizzaro Reactions",
            "question_count": 4
          },
          {
            "id": 1181,
            "name": "Carboxylic Acids (Preparation, Acidic Strength Order, HVZ & Esterification)",
            "question_count": 9
          }
        ]
      },
      {
        "id": 97,
        "name": "Amines",
        "class_level": 12,
        "order_index": 19,
        "question_count": 38,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 20,
          "hard": 8
        },
        "topics": [
          {
            "id": 562,
            "name": "Preparation of Amines",
            "question_count": 1
          },
          {
            "id": 563,
            "name": "Diazonium Salts",
            "question_count": 4
          },
          {
            "id": 650,
            "name": "Chemical Reactions of Amines & Anilines",
            "question_count": 4
          },
          {
            "id": 1182,
            "name": "Classification & Preparation of Amines (Gabriel Phthalimide, Hofmann Bromamide)",
            "question_count": 5
          },
          {
            "id": 1183,
            "name": "Basic Strength of Aliphatic & Aromatic Amines (Gas vs Aqueous Phase)",
            "question_count": 7
          },
          {
            "id": 1184,
            "name": "Chemical Reactions of Amines (Hinsberg Test, Carbylamine, Acylation)",
            "question_count": 8
          },
          {
            "id": 1185,
            "name": "Electrophilic Substitution in Aniline (Bromination, Nitration, Sulphonation)",
            "question_count": 4
          },
          {
            "id": 1186,
            "name": "Diazonium Salts (Preparation, Sandmeyer, Gattermann & Coupling Reactions)",
            "question_count": 5
          }
        ]
      },
      {
        "id": 99,
        "name": "Biomolecules",
        "class_level": 12,
        "order_index": 20,
        "question_count": 33,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 15,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 567,
            "name": "Disaccharides",
            "question_count": 2
          },
          {
            "id": 568,
            "name": "Proteins",
            "question_count": 2
          },
          {
            "id": 569,
            "name": "Vitamins",
            "question_count": 2
          },
          {
            "id": 570,
            "name": "Enzymes",
            "question_count": 2
          },
          {
            "id": 571,
            "name": "Nucleic Acids",
            "question_count": 2
          },
          {
            "id": 572,
            "name": "Glucose",
            "question_count": 1
          },
          {
            "id": 573,
            "name": "Monosaccharides",
            "question_count": 1
          },
          {
            "id": 1187,
            "name": "Monosaccharides & Structure/Reactions of Glucose and Fructose",
            "question_count": 2
          },
          {
            "id": 1188,
            "name": "Disaccharides & Polysaccharides (Sucrose, Maltose, Lactose, Starch, Cellulose)",
            "question_count": 4
          },
          {
            "id": 1189,
            "name": "Amino Acids, Zwitterion & Structure/Denaturation of Proteins",
            "question_count": 4
          },
          {
            "id": 1190,
            "name": "Enzymes & Mechanism of Action",
            "question_count": 3
          },
          {
            "id": 1191,
            "name": "Vitamins (Classification, Sources & Deficiency Diseases)",
            "question_count": 5
          },
          {
            "id": 1192,
            "name": "Nucleic Acids (DNA, RNA, Nucleosides, Nucleotides & Base Pairing)",
            "question_count": 3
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
        "class_level": 11,
        "order_index": 1,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 11,
          "medium": 13,
          "hard": 8
        },
        "topics": [
          {
            "id": 338,
            "name": "Diversity in the Living World",
            "question_count": 17
          },
          {
            "id": 339,
            "name": "Taxonomic Categories",
            "question_count": 1
          },
          {
            "id": 340,
            "name": "Taxonomical Aids",
            "question_count": 3
          },
          {
            "id": 1193,
            "name": "Characteristics of Living Organisms & Diversity",
            "question_count": 2
          },
          {
            "id": 1194,
            "name": "Binomial Nomenclature & ICBN/ICZN Rules",
            "question_count": 2
          },
          {
            "id": 1195,
            "name": "Taxonomic Categories & Hierarchy (Species to Kingdom)",
            "question_count": 4
          },
          {
            "id": 1196,
            "name": "Taxonomical Aids & Herbariums / Botanical Gardens",
            "question_count": 3
          }
        ]
      },
      {
        "id": 38,
        "name": "Biological Classification",
        "class_level": 11,
        "order_index": 2,
        "question_count": 46,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 27,
          "medium": 11,
          "hard": 8
        },
        "topics": [
          {
            "id": 341,
            "name": "Introduction",
            "question_count": 1
          },
          {
            "id": 342,
            "name": "Kingdom Monera",
            "question_count": 4
          },
          {
            "id": 343,
            "name": "Kingdom Protista",
            "question_count": 4
          },
          {
            "id": 344,
            "name": "Kingdom Fungi",
            "question_count": 4
          },
          {
            "id": 345,
            "name": "Kingdom Animalia",
            "question_count": 1
          },
          {
            "id": 346,
            "name": "Viruses, Viroids, Prions & Lichens",
            "question_count": 9
          },
          {
            "id": 1197,
            "name": "Kingdom Systems (Two to Five Kingdom Classification)",
            "question_count": 2
          },
          {
            "id": 1198,
            "name": "Kingdom Monera (Archaebacteria, Eubacteria & Mycoplasma)",
            "question_count": 10
          },
          {
            "id": 1199,
            "name": "Kingdom Protista (Chrysophytes, Dinoflagellates, Euglenoids, Slime Moulds, Protozoans)",
            "question_count": 4
          },
          {
            "id": 1200,
            "name": "Kingdom Fungi (Phycomycetes, Ascomycetes, Basidiomycetes, Deuteromycetes)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 39,
        "name": "Plant Kingdom",
        "class_level": 11,
        "order_index": 3,
        "question_count": 55,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 22,
          "medium": 25,
          "hard": 8
        },
        "topics": [
          {
            "id": 208,
            "name": "Algae",
            "question_count": 5
          },
          {
            "id": 209,
            "name": "Bryophytes",
            "question_count": 1
          },
          {
            "id": 210,
            "name": "Pteridophytes",
            "question_count": 3
          },
          {
            "id": 211,
            "name": "Gymnosperms",
            "question_count": 6
          },
          {
            "id": 212,
            "name": "Angiosperms",
            "question_count": 3
          },
          {
            "id": 337,
            "name": "Plant Life Cycles",
            "question_count": 4
          },
          {
            "id": 1201,
            "name": "Systems of Classification (Artificial, Natural & Phylogenetic)",
            "question_count": 1
          },
          {
            "id": 1202,
            "name": "Algae (Chlorophyceae, Phaeophyceae & Rhodophyceae)",
            "question_count": 20
          },
          {
            "id": 1203,
            "name": "Bryophytes (Liverworts & Mosses)",
            "question_count": 4
          },
          {
            "id": 1204,
            "name": "Pteridophytes (Classes, Heterospory & Seed Habit)",
            "question_count": 3
          },
          {
            "id": 1205,
            "name": "Gymnosperms & Plant Life Cycles",
            "question_count": 5
          }
        ]
      },
      {
        "id": 40,
        "name": "Animal Kingdom",
        "class_level": 11,
        "order_index": 4,
        "question_count": 56,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 20,
          "medium": 28,
          "hard": 8
        },
        "topics": [
          {
            "id": 308,
            "name": "Basis of Classification",
            "question_count": 3
          },
          {
            "id": 309,
            "name": "Porifera, Coelenterata, Ctenophora, Platyhelminthes & Aschelminthes",
            "question_count": 2
          },
          {
            "id": 310,
            "name": "Annelida, Arthropoda, Mollusca & Echinodermata",
            "question_count": 6
          },
          {
            "id": 311,
            "name": "Hemichordata & Chordata",
            "question_count": 4
          },
          {
            "id": 312,
            "name": "Cyclostomata, Chondrichthyes & Osteichthyes",
            "question_count": 5
          },
          {
            "id": 313,
            "name": "Amphibia, Reptilia, Aves & Mammalia",
            "question_count": 8
          },
          {
            "id": 1206,
            "name": "Basis of Classification (Symmetry, Coelom, Segmentation & Notochord)",
            "question_count": 2
          },
          {
            "id": 1207,
            "name": "Porifera, Coelenterata (Cnidaria) & Ctenophora",
            "question_count": 6
          },
          {
            "id": 1208,
            "name": "Platyhelminthes, Aschelminthes & Annelida",
            "question_count": 5
          },
          {
            "id": 1209,
            "name": "Arthropoda, Mollusca, Echinodermata & Hemichordata",
            "question_count": 6
          },
          {
            "id": 1210,
            "name": "Chordata (Urochordata, Cephalochordata & Cyclostomata)",
            "question_count": 4
          },
          {
            "id": 1211,
            "name": "Vertebrata Classes (Pisces, Amphibia, Reptilia, Aves, Mammalia)",
            "question_count": 5
          }
        ]
      },
      {
        "id": 41,
        "name": "Morphology of Flowering Plants",
        "class_level": 11,
        "order_index": 5,
        "question_count": 54,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 23,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 347,
            "name": "The Root",
            "question_count": 5
          },
          {
            "id": 348,
            "name": "The Stem",
            "question_count": 1
          },
          {
            "id": 349,
            "name": "The Leaf",
            "question_count": 1
          },
          {
            "id": 350,
            "name": "The Flower",
            "question_count": 1
          },
          {
            "id": 351,
            "name": "The Fruit",
            "question_count": 4
          },
          {
            "id": 352,
            "name": "The Seed",
            "question_count": 3
          },
          {
            "id": 353,
            "name": "Description of Familes-Fabaceae, Solanaceae, Liliaceae",
            "question_count": 6
          },
          {
            "id": 1212,
            "name": "Root Systems, Regions & Modifications",
            "question_count": 5
          },
          {
            "id": 1213,
            "name": "Stem & Leaf (Phyllotaxy, Venation & Modifications)",
            "question_count": 6
          },
          {
            "id": 1214,
            "name": "Inflorescence (Racemose & Cymose)",
            "question_count": 1
          },
          {
            "id": 1215,
            "name": "The Flower (Symmetry, Position of Ovary & Aestivation)",
            "question_count": 12
          },
          {
            "id": 1216,
            "name": "Androecium & Gynoecium (Placentation Types)",
            "question_count": 6
          },
          {
            "id": 1217,
            "name": "Fruit, Monocot/Dicot Seed & Floral Formula (Solanaceae, Brassicaceae, Fabaceae, Liliaceae)",
            "question_count": 3
          }
        ]
      },
      {
        "id": 42,
        "name": "Anatomy of Flowering Plants",
        "class_level": 11,
        "order_index": 6,
        "question_count": 45,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 25,
          "medium": 12,
          "hard": 8
        },
        "topics": [
          {
            "id": 354,
            "name": "Meristematic Tissues",
            "question_count": 2
          },
          {
            "id": 355,
            "name": "Permanent Tissues",
            "question_count": 2
          },
          {
            "id": 356,
            "name": "Tissue System",
            "question_count": 1
          },
          {
            "id": 357,
            "name": "Anatomy of Dicot & Monocot Plants",
            "question_count": 1
          },
          {
            "id": 358,
            "name": "Secondary Growth",
            "question_count": 5
          },
          {
            "id": 1218,
            "name": "Meristematic & Simple Permanent Tissues",
            "question_count": 2
          },
          {
            "id": 1219,
            "name": "Complex Tissues (Xylem & Phloem)",
            "question_count": 7
          },
          {
            "id": 1220,
            "name": "Tissue Systems (Epidermal, Ground & Vascular)",
            "question_count": 4
          },
          {
            "id": 1221,
            "name": "Anatomy of Dicot & Monocot Root, Stem & Leaf",
            "question_count": 7
          },
          {
            "id": 1222,
            "name": "Secondary Growth (Vascular Cambium & Cork Cambium)",
            "question_count": 14
          }
        ]
      },
      {
        "id": 53,
        "name": "Structural Organisation in Animals",
        "class_level": 11,
        "order_index": 7,
        "question_count": 41,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 287,
            "name": "Epithelial & Connective Tissue",
            "question_count": 1
          },
          {
            "id": 288,
            "name": "Muscle Tissue & Neural Tissue",
            "question_count": 2
          },
          {
            "id": 289,
            "name": "Earthworm",
            "question_count": 1
          },
          {
            "id": 290,
            "name": "Cockroach",
            "question_count": 15
          },
          {
            "id": 291,
            "name": "Frog",
            "question_count": 1
          },
          {
            "id": 1223,
            "name": "Epithelial Tissue (Simple, Compound, Glandular & Cell Junctions)",
            "question_count": 6
          },
          {
            "id": 1224,
            "name": "Connective Tissue (Loose, Dense & Specialised — Bone, Cartilage, Blood)",
            "question_count": 10
          },
          {
            "id": 1225,
            "name": "Muscular & Neural Tissue",
            "question_count": 1
          },
          {
            "id": 1226,
            "name": "Morphology & Anatomy of Frog (Digestive, Circulatory, Nervous, Reproductive)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 60,
        "name": "Cell: The Unit of Life",
        "class_level": 11,
        "order_index": 8,
        "question_count": 61,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 30,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 328,
            "name": "An Overview of Cell and Cell Theory",
            "question_count": 3
          },
          {
            "id": 329,
            "name": "Prokaryotic Cells",
            "question_count": 5
          },
          {
            "id": 330,
            "name": "Endomembrane System",
            "question_count": 3
          },
          {
            "id": 331,
            "name": "Mitochondria, Plastids, Ribosomes",
            "question_count": 6
          },
          {
            "id": 332,
            "name": "Cytoskeleton, Cilia and Flagella, Centrosome and Centrioles",
            "question_count": 2
          },
          {
            "id": 333,
            "name": "Nucleus and Microbodies",
            "question_count": 3
          },
          {
            "id": 1227,
            "name": "Cell Theory & Overview of Prokaryotic vs Eukaryotic Cells",
            "question_count": 2
          },
          {
            "id": 1228,
            "name": "Prokaryotic Cell (Cell Envelope, Mesosomes, Ribosomes & Inclusion Bodies)",
            "question_count": 11
          },
          {
            "id": 1229,
            "name": "Cell Membrane (Fluid Mosaic Model) & Cell Wall",
            "question_count": 2
          },
          {
            "id": 1230,
            "name": "Endomembrane System (ER, Golgi, Lysosomes & Vacuoles)",
            "question_count": 12
          },
          {
            "id": 1231,
            "name": "Mitochondria & Plastids",
            "question_count": 5
          },
          {
            "id": 1232,
            "name": "Ribosomes, Cytoskeleton, Cilia/Flagella, Centrosome & Nucleus (Chromosomes)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 44,
        "name": "Biomolecules",
        "class_level": 11,
        "order_index": 9,
        "question_count": 47,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 16,
          "medium": 23,
          "hard": 8
        },
        "topics": [
          {
            "id": 238,
            "name": "Enzymes",
            "question_count": 1
          },
          {
            "id": 292,
            "name": "Analysis of Chemical Composition",
            "question_count": 2
          },
          {
            "id": 293,
            "name": "Primary & Secondary Metabolites",
            "question_count": 2
          },
          {
            "id": 294,
            "name": "Biomacromolecules & Proteins",
            "question_count": 4
          },
          {
            "id": 295,
            "name": "Polysaccharides, Nucleic Acids & Types of Bond",
            "question_count": 5
          },
          {
            "id": 1233,
            "name": "Primary & Secondary Metabolites & Micromolecules",
            "question_count": 6
          },
          {
            "id": 1234,
            "name": "Amino Acids & Proteins (Primary to Quaternary Structure)",
            "question_count": 5
          },
          {
            "id": 1235,
            "name": "Polysaccharides & Nucleic Acids",
            "question_count": 7
          },
          {
            "id": 1236,
            "name": "Lipids & Nature of Bond Linking Monomers",
            "question_count": 7
          },
          {
            "id": 1237,
            "name": "Enzymes (Mechanism, Km, Factors, Inhibition & Classification)",
            "question_count": 8
          }
        ]
      },
      {
        "id": 61,
        "name": "Cell Cycle and Cell Division",
        "class_level": 11,
        "order_index": 10,
        "question_count": 49,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 21,
          "medium": 20,
          "hard": 8
        },
        "topics": [
          {
            "id": 334,
            "name": "Cell Cycle",
            "question_count": 2
          },
          {
            "id": 335,
            "name": "Mitosis",
            "question_count": 0
          },
          {
            "id": 336,
            "name": "Meiosis",
            "question_count": 0
          },
          {
            "id": 1238,
            "name": "Phases of Cell Cycle (G1, S, G2, G0 Quiescent Stage)",
            "question_count": 19
          },
          {
            "id": 1239,
            "name": "Mitosis (Prophase to Telophase & Cytokinesis) & Significance",
            "question_count": 9
          },
          {
            "id": 1240,
            "name": "Meiosis I (Prophase I Substages: Leptotene to Diakinesis)",
            "question_count": 15
          },
          {
            "id": 1241,
            "name": "Meiosis II & Significance of Meiosis",
            "question_count": 4
          }
        ]
      },
      {
        "id": 63,
        "name": "Photosynthesis in Higher Plants",
        "class_level": 11,
        "order_index": 11,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 14,
          "hard": 8
        },
        "topics": [
          {
            "id": 363,
            "name": "Experiments of Photosynthesis",
            "question_count": 2
          },
          {
            "id": 364,
            "name": "Location & Pigments of Photosynthesis",
            "question_count": 4
          },
          {
            "id": 365,
            "name": "Light Reaction & Electron Transport",
            "question_count": 1
          },
          {
            "id": 366,
            "name": "Where are ATP & NADPH Used?",
            "question_count": 0
          },
          {
            "id": 367,
            "name": "C4 Pathway & Photorespiration",
            "question_count": 1
          },
          {
            "id": 368,
            "name": "Factors Affecting Photosynthesis",
            "question_count": 0
          },
          {
            "id": 1242,
            "name": "Early Experiments & Site of Photosynthesis (Pigments)",
            "question_count": 2
          },
          {
            "id": 1243,
            "name": "Light Reaction (PS I, PS II, Electron Transport & Photophosphorylation)",
            "question_count": 7
          },
          {
            "id": 1244,
            "name": "Chemiosmotic Hypothesis (ATP Synthesis)",
            "question_count": 3
          },
          {
            "id": 1245,
            "name": "Calvin Cycle (C3 Pathway)",
            "question_count": 2
          },
          {
            "id": 1246,
            "name": "Hatch and Slack Pathway (C4 Plants) & Photorespiration (C2)",
            "question_count": 9
          },
          {
            "id": 1247,
            "name": "Factors Affecting Photosynthesis (Blackman Law)",
            "question_count": 1
          }
        ]
      },
      {
        "id": 62,
        "name": "Respiration in Plants",
        "class_level": 11,
        "order_index": 12,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 359,
            "name": "Glycolysis & Fermentation",
            "question_count": 5
          },
          {
            "id": 360,
            "name": "Aerobic Respiration",
            "question_count": 2
          },
          {
            "id": 361,
            "name": "Respiratory Balance Sheet & Amphibolic Pathway",
            "question_count": 3
          },
          {
            "id": 362,
            "name": "Respiratory Quotient",
            "question_count": 3
          },
          {
            "id": 1248,
            "name": "Glycolysis (EMP Pathway) & Fermentation",
            "question_count": 3
          },
          {
            "id": 1249,
            "name": "Link Reaction & Krebs Cycle (TCA Cycle)",
            "question_count": 6
          },
          {
            "id": 1250,
            "name": "Electron Transport System (ETS) & Oxidative Phosphorylation",
            "question_count": 4
          },
          {
            "id": 1251,
            "name": "Respiratory Balance Sheet, Amphibolic Pathway & Respiratory Quotient (RQ)",
            "question_count": 2
          }
        ]
      },
      {
        "id": 64,
        "name": "Plant Growth and Development",
        "class_level": 11,
        "order_index": 13,
        "question_count": 41,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 17,
          "medium": 16,
          "hard": 8
        },
        "topics": [
          {
            "id": 369,
            "name": "Growth",
            "question_count": 1
          },
          {
            "id": 370,
            "name": "Differentiation, Dedifferentiation, Redifferentiation and Development",
            "question_count": 4
          },
          {
            "id": 371,
            "name": "Plant Growth Regulators",
            "question_count": 5
          },
          {
            "id": 372,
            "name": "Photoperiodism, Vernalisation, Seed Dormancy",
            "question_count": 5
          },
          {
            "id": 1252,
            "name": "Growth Phases, Arithmetic/Geometric Growth & Differentiation/Dedifferentiation",
            "question_count": 5
          },
          {
            "id": 1253,
            "name": "Plant Growth Regulators (Auxins & Gibberellins)",
            "question_count": 13
          },
          {
            "id": 1254,
            "name": "Cytokinins, Ethylene & Abscisic Acid (ABA)",
            "question_count": 8
          },
          {
            "id": 1255,
            "name": "Photoperiodism & Vernalisation",
            "question_count": 0
          }
        ]
      },
      {
        "id": 54,
        "name": "Breathing and Exchange of Gases",
        "class_level": 11,
        "order_index": 14,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 14,
          "hard": 8
        },
        "topics": [
          {
            "id": 296,
            "name": "Mechanism of Breathing",
            "question_count": 3
          },
          {
            "id": 297,
            "name": "Respiratory Volumes & Capacities",
            "question_count": 5
          },
          {
            "id": 298,
            "name": "Exchange and Transport of Gases",
            "question_count": 1
          },
          {
            "id": 299,
            "name": "Regulation & Disorders of Respiratory System",
            "question_count": 2
          },
          {
            "id": 1256,
            "name": "Human Respiratory System & Mechanism of Breathing",
            "question_count": 2
          },
          {
            "id": 1257,
            "name": "Respiratory Volumes and Capacities",
            "question_count": 2
          },
          {
            "id": 1258,
            "name": "Exchange of Gases (Alveolar & Tissue Partial Pressures)",
            "question_count": 4
          },
          {
            "id": 1259,
            "name": "Transport of O2 (Oxygen Dissociation Curve) & CO2",
            "question_count": 6
          },
          {
            "id": 1260,
            "name": "Regulation of Respiration & Disorders (Asthma, Emphysema, Occupational)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 55,
        "name": "Body Fluids and Circulation",
        "class_level": 11,
        "order_index": 15,
        "question_count": 36,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 12,
          "medium": 16,
          "hard": 8
        },
        "topics": [
          {
            "id": 300,
            "name": "Blood and Lymph",
            "question_count": 2
          },
          {
            "id": 301,
            "name": "Circulatory Pathways",
            "question_count": 4
          },
          {
            "id": 302,
            "name": "Double Circulation & Regulation of Cardiac Activity",
            "question_count": 2
          },
          {
            "id": 303,
            "name": "Disorders of Circulatory System",
            "question_count": 1
          },
          {
            "id": 1261,
            "name": "Blood Plasma, Formed Elements (RBC, WBC Types, Platelets) & Blood Groups (ABO, Rh)",
            "question_count": 12
          },
          {
            "id": 1262,
            "name": "Coagulation of Blood & Lymph",
            "question_count": 3
          },
          {
            "id": 1263,
            "name": "Human Heart Structure, Conducting System & Cardiac Cycle",
            "question_count": 7
          },
          {
            "id": 1264,
            "name": "Electrocardiogram (ECG PQRST Waves) & Double Circulation",
            "question_count": 4
          },
          {
            "id": 1265,
            "name": "Regulation of Cardiac Activity & Circulatory Disorders",
            "question_count": 1
          }
        ]
      },
      {
        "id": 56,
        "name": "Excretory Products and their Elimination",
        "class_level": 11,
        "order_index": 16,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 14,
          "hard": 8
        },
        "topics": [
          {
            "id": 304,
            "name": "Excretory Organs & Human Excretory System",
            "question_count": 4
          },
          {
            "id": 305,
            "name": "Urine Formation & Function of Tubules",
            "question_count": 1
          },
          {
            "id": 306,
            "name": "Mechanism of Concentration, Regulation & Micturition",
            "question_count": 2
          },
          {
            "id": 307,
            "name": "Role of Other Organs & Excretory Disorders",
            "question_count": 3
          },
          {
            "id": 1266,
            "name": "Modes of Excretion (Ammonotelism, Ureotelism, Uricotelism) & Human Excretory System",
            "question_count": 4
          },
          {
            "id": 1267,
            "name": "Structure of Nephron & Urine Formation (Glomerular Filtration)",
            "question_count": 4
          },
          {
            "id": 1268,
            "name": "Functions of Tubules (PCT, Loop of Henle, DCT, Collecting Duct)",
            "question_count": 6
          },
          {
            "id": 1269,
            "name": "Counter-Current Mechanism & Concentration of Filtrate",
            "question_count": 3
          },
          {
            "id": 1270,
            "name": "Regulation of Kidney Function (ADH, JGA/RAAS, ANF) & Disorders",
            "question_count": 5
          }
        ]
      },
      {
        "id": 58,
        "name": "Locomotion and Movement",
        "class_level": 11,
        "order_index": 17,
        "question_count": 38,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 11,
          "medium": 19,
          "hard": 8
        },
        "topics": [
          {
            "id": 319,
            "name": "Types of Movement & Muscle",
            "question_count": 1
          },
          {
            "id": 320,
            "name": "Skeletal System",
            "question_count": 1
          },
          {
            "id": 321,
            "name": "Joints",
            "question_count": 2
          },
          {
            "id": 322,
            "name": "Disorders of Muscular & Skeletal System",
            "question_count": 4
          },
          {
            "id": 1271,
            "name": "Types of Movement & Structure of Skeletal Muscle (Sarcomere, Actin, Myosin)",
            "question_count": 3
          },
          {
            "id": 1272,
            "name": "Mechanism of Muscle Contraction (Sliding Filament Theory & Red/White Fibres)",
            "question_count": 7
          },
          {
            "id": 1273,
            "name": "Axial Skeleton (Skull, Vertebral Column, Ribs & Sternum)",
            "question_count": 3
          },
          {
            "id": 1274,
            "name": "Appendicular Skeleton (Pectoral, Pelvic Girdles & Limbs)",
            "question_count": 3
          },
          {
            "id": 1275,
            "name": "Joints (Fibrous, Cartilaginous, Synovial) & Disorders (Myasthenia, Tetany, Arthritis, Gout)",
            "question_count": 14
          }
        ]
      },
      {
        "id": 57,
        "name": "Neural Control and Coordination",
        "class_level": 11,
        "order_index": 18,
        "question_count": 28,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 10,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 314,
            "name": "Neural System, Human Neural System & Neuron",
            "question_count": 4
          },
          {
            "id": 315,
            "name": "Central Nervous System & Reflex Action",
            "question_count": 2
          },
          {
            "id": 316,
            "name": "Reflex Action & Reflex Arc",
            "question_count": 1
          },
          {
            "id": 317,
            "name": "Sensory Organs - Eye",
            "question_count": 6
          },
          {
            "id": 318,
            "name": "Sensory Organs - Ear",
            "question_count": 3
          },
          {
            "id": 1276,
            "name": "Neuron Structure, Types & Generation/Conduction of Nerve Impulse",
            "question_count": 1
          },
          {
            "id": 1277,
            "name": "Synapse, Neurotransmitters & Saltatory Conduction",
            "question_count": 3
          },
          {
            "id": 1278,
            "name": "Central Nervous System (Forebrain, Midbrain, Hindbrain & Reflex Arc)",
            "question_count": 5
          },
          {
            "id": 1279,
            "name": "Sensory Organs (Eye & Ear Anatomy and Mechanism)",
            "question_count": 3
          }
        ]
      },
      {
        "id": 59,
        "name": "Chemical Coordination and Integration",
        "class_level": 11,
        "order_index": 19,
        "question_count": 41,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 12,
          "medium": 21,
          "hard": 8
        },
        "topics": [
          {
            "id": 323,
            "name": "Hypothalamus, Pituitary Gland & Pineal Gland",
            "question_count": 7
          },
          {
            "id": 324,
            "name": "Thyroid, Parathyroid & Thymus",
            "question_count": 3
          },
          {
            "id": 325,
            "name": "Adrenal Gland & Pancreas",
            "question_count": 5
          },
          {
            "id": 326,
            "name": "Testis, Ovary & Hormones of Heart, Kidney & GI Tract",
            "question_count": 3
          },
          {
            "id": 327,
            "name": "Mechanism of Hormone Action",
            "question_count": 2
          },
          {
            "id": 1280,
            "name": "Hypothalamus & Pituitary Gland Hormones",
            "question_count": 2
          },
          {
            "id": 1281,
            "name": "Pineal, Thyroid, Parathyroid & Thymus Glands",
            "question_count": 5
          },
          {
            "id": 1282,
            "name": "Adrenal Gland (Cortex & Medulla) & Pancreas (Insulin/Glucagon)",
            "question_count": 7
          },
          {
            "id": 1283,
            "name": "Testis, Ovary, Heart/Kidney/GI Tract Hormones",
            "question_count": 5
          },
          {
            "id": 1284,
            "name": "Mechanism of Hormone Action (Membrane vs Nuclear Receptors) & Disorders",
            "question_count": 2
          }
        ]
      },
      {
        "id": 71,
        "name": "Sexual Reproduction in Flowering Plants",
        "class_level": 12,
        "order_index": 20,
        "question_count": 64,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 37,
          "medium": 19,
          "hard": 8
        },
        "topics": [
          {
            "id": 406,
            "name": "Flower and Pre-fertilisation",
            "question_count": 3
          },
          {
            "id": 407,
            "name": "Double Fertilisation",
            "question_count": 3
          },
          {
            "id": 408,
            "name": "Post Fertilisation",
            "question_count": 3
          },
          {
            "id": 409,
            "name": "Apomixis and Polyembryony",
            "question_count": 2
          },
          {
            "id": 1285,
            "name": "Pre-Fertilisation (Stamen, Microsporogenesis & Pollen Grain)",
            "question_count": 9
          },
          {
            "id": 1286,
            "name": "Pistil, Megasporogenesis & Embryo Sac (7-Celled 8-Nucleate)",
            "question_count": 10
          },
          {
            "id": 1287,
            "name": "Pollination (Types, Agents & Outbreeding Devices)",
            "question_count": 21
          },
          {
            "id": 1288,
            "name": "Pollen-Pistil Interaction & Double Fertilisation (Triple Fusion)",
            "question_count": 2
          },
          {
            "id": 1289,
            "name": "Endosperm, Embryo, Seed, Fruit, Apomixis & Polyembryony",
            "question_count": 11
          }
        ]
      },
      {
        "id": 52,
        "name": "Human Reproduction",
        "class_level": 12,
        "order_index": 21,
        "question_count": 44,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 16,
          "medium": 20,
          "hard": 8
        },
        "topics": [
          {
            "id": 283,
            "name": "Gametogenesis",
            "question_count": 5
          },
          {
            "id": 431,
            "name": "Male Reproductive System",
            "question_count": 4
          },
          {
            "id": 432,
            "name": "Female Reproductive System",
            "question_count": 5
          },
          {
            "id": 433,
            "name": "Menstrual Cycle",
            "question_count": 1
          },
          {
            "id": 434,
            "name": "Fertilisation and Implantation",
            "question_count": 4
          },
          {
            "id": 435,
            "name": "Pregnancy and Embryonic Development",
            "question_count": 1
          },
          {
            "id": 436,
            "name": "Parturition and Lactation",
            "question_count": 1
          },
          {
            "id": 1290,
            "name": "Male Reproductive System & Spermatogenesis",
            "question_count": 3
          },
          {
            "id": 1291,
            "name": "Female Reproductive System & Oogenesis",
            "question_count": 5
          },
          {
            "id": 1292,
            "name": "Menstrual Cycle (Hormonal Control & Phases)",
            "question_count": 5
          },
          {
            "id": 1293,
            "name": "Fertilisation, Cleavage & Implantation",
            "question_count": 4
          },
          {
            "id": 1294,
            "name": "Pregnancy, Placenta, Parturition & Lactation",
            "question_count": 6
          }
        ]
      },
      {
        "id": 72,
        "name": "Reproductive Health",
        "class_level": 12,
        "order_index": 22,
        "question_count": 46,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 21,
          "medium": 17,
          "hard": 8
        },
        "topics": [
          {
            "id": 410,
            "name": "Reproductive Health Problems and Strategies",
            "question_count": 2
          },
          {
            "id": 411,
            "name": "Population Stabilisation and Birth Control",
            "question_count": 1
          },
          {
            "id": 412,
            "name": "Medical Termination of Pregnancy And Sexual Transmitted Diseases",
            "question_count": 7
          },
          {
            "id": 413,
            "name": "Infertility",
            "question_count": 1
          },
          {
            "id": 1295,
            "name": "Population Explosion & Birth Control (Natural, Barrier, IUDs, Oral Pills, Surgical)",
            "question_count": 19
          },
          {
            "id": 1296,
            "name": "MTP (Medical Termination of Pregnancy) & Amniocentesis",
            "question_count": 5
          },
          {
            "id": 1297,
            "name": "Sexually Transmitted Infections (STIs)",
            "question_count": 3
          },
          {
            "id": 1298,
            "name": "Infertility & Assisted Reproductive Technologies (IVF-ET, ZIFT, GIFT, ICSI, IUI)",
            "question_count": 8
          }
        ]
      },
      {
        "id": 70,
        "name": "Principles of Inheritance and Variation",
        "class_level": 12,
        "order_index": 23,
        "question_count": 65,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 27,
          "medium": 30,
          "hard": 8
        },
        "topics": [
          {
            "id": 400,
            "name": "Mendal's Laws of Inheritance And Inheritance of One Gene",
            "question_count": 11
          },
          {
            "id": 401,
            "name": "Inheritance of Two Genes",
            "question_count": 1
          },
          {
            "id": 402,
            "name": "Chromosomal Theory of Inheritance",
            "question_count": 0
          },
          {
            "id": 403,
            "name": "Linkage and Recombination, Polygenic Inheritance and Pleiotropy",
            "question_count": 4
          },
          {
            "id": 404,
            "name": "Sex Determination And Mutation",
            "question_count": 1
          },
          {
            "id": 405,
            "name": "Genetic Disorders",
            "question_count": 9
          },
          {
            "id": 1299,
            "name": "Mendel's Laws of Inheritance (Monohybrid & Dihybrid Crosses)",
            "question_count": 2
          },
          {
            "id": 1300,
            "name": "Deviations from Mendelism (Incomplete Dominance, Codominance, Multiple Alleles, Pleiotropy, Polygenic)",
            "question_count": 15
          },
          {
            "id": 1301,
            "name": "Chromosomal Theory of Inheritance, Linkage & Recombination",
            "question_count": 8
          },
          {
            "id": 1302,
            "name": "Sex Determination (Humans, Birds, Honey Bee)",
            "question_count": 2
          },
          {
            "id": 1303,
            "name": "Mutation, Pedigree Analysis & Mendelian Disorders (Haemophilia, Sickle Cell, Thalassemia)",
            "question_count": 5
          },
          {
            "id": 1304,
            "name": "Chromosomal Disorders (Down, Klinefelter & Turner Syndromes)",
            "question_count": 7
          }
        ]
      },
      {
        "id": 69,
        "name": "Molecular Basis of Inheritance",
        "class_level": 12,
        "order_index": 24,
        "question_count": 78,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 27,
          "medium": 43,
          "hard": 8
        },
        "topics": [
          {
            "id": 392,
            "name": "DNA",
            "question_count": 5
          },
          {
            "id": 393,
            "name": "The Search For Genetic Material And RNA World",
            "question_count": 7
          },
          {
            "id": 394,
            "name": "Replication",
            "question_count": 1
          },
          {
            "id": 395,
            "name": "Transcription",
            "question_count": 2
          },
          {
            "id": 396,
            "name": "Genetic Code",
            "question_count": 3
          },
          {
            "id": 397,
            "name": "Translation",
            "question_count": 1
          },
          {
            "id": 398,
            "name": "Regulation of Gene Expression",
            "question_count": 1
          },
          {
            "id": 399,
            "name": "Human Genome Project And DNA Fingerprinting",
            "question_count": 2
          },
          {
            "id": 1305,
            "name": "Structure of DNA & Packaging (Nucleosome)",
            "question_count": 10
          },
          {
            "id": 1306,
            "name": "Search for Genetic Material (Griffith, Avery, Hershey-Chase)",
            "question_count": 3
          },
          {
            "id": 1307,
            "name": "DNA Replication (Meselson-Stahl & Enzymes)",
            "question_count": 6
          },
          {
            "id": 1308,
            "name": "Transcription (Prokaryotes & Eukaryotes Splicing/Capping/Tailing)",
            "question_count": 12
          },
          {
            "id": 1309,
            "name": "Genetic Code & Translation (Protein Synthesis)",
            "question_count": 5
          },
          {
            "id": 1310,
            "name": "Regulation of Gene Expression (Lac Operon)",
            "question_count": 7
          },
          {
            "id": 1311,
            "name": "Human Genome Project (HGP) & DNA Fingerprinting (VNTR)",
            "question_count": 13
          }
        ]
      },
      {
        "id": 48,
        "name": "Evolution",
        "class_level": 12,
        "order_index": 25,
        "question_count": 52,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 15,
          "medium": 29,
          "hard": 8
        },
        "topics": [
          {
            "id": 425,
            "name": "Origin of Life & Theories of Evolution",
            "question_count": 5
          },
          {
            "id": 426,
            "name": "Evidences of Evolution",
            "question_count": 1
          },
          {
            "id": 427,
            "name": "Adaptive Radiation",
            "question_count": 1
          },
          {
            "id": 428,
            "name": "Biological Evolution And Mechanism of Evolution",
            "question_count": 8
          },
          {
            "id": 429,
            "name": "Hardy-Weinberg Principle",
            "question_count": 1
          },
          {
            "id": 430,
            "name": "Human Evolution",
            "question_count": 2
          },
          {
            "id": 1312,
            "name": "Origin of Life (Oparin-Haldane & Miller Experiment)",
            "question_count": 2
          },
          {
            "id": 1313,
            "name": "Evidences for Evolution (Paleontological, Homologous, Analogous, Embryological)",
            "question_count": 13
          },
          {
            "id": 1314,
            "name": "Theories of Evolution (Lamarck, Darwin's Natural Selection & Mutation Theory)",
            "question_count": 4
          },
          {
            "id": 1315,
            "name": "Adaptive Radiation & Industrial Melanism",
            "question_count": 5
          },
          {
            "id": 1316,
            "name": "Hardy-Weinberg Principle & Factors Affecting Equilibrium",
            "question_count": 6
          },
          {
            "id": 1317,
            "name": "Origin and Evolution of Man",
            "question_count": 4
          }
        ]
      },
      {
        "id": 65,
        "name": "Human Health and Diseases",
        "class_level": 12,
        "order_index": 26,
        "question_count": 44,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 20,
          "medium": 16,
          "hard": 8
        },
        "topics": [
          {
            "id": 373,
            "name": "Common Disease in Humans",
            "question_count": 2
          },
          {
            "id": 374,
            "name": "Immunity",
            "question_count": 2
          },
          {
            "id": 375,
            "name": "AIDS",
            "question_count": 1
          },
          {
            "id": 376,
            "name": "Cancer",
            "question_count": 1
          },
          {
            "id": 377,
            "name": "Drugs & Alcohol Abuse",
            "question_count": 4
          },
          {
            "id": 1318,
            "name": "Common Infectious Diseases (Bacterial, Viral, Protozoan, Helminth, Fungal)",
            "question_count": 11
          },
          {
            "id": 1319,
            "name": "Life Cycle of Plasmodium (Malaria)",
            "question_count": 2
          },
          {
            "id": 1320,
            "name": "Innate & Acquired Immunity, Active/Passive & Antibodies",
            "question_count": 8
          },
          {
            "id": 1321,
            "name": "Allergies, Autoimmunity & Lymphoid Organs",
            "question_count": 7
          },
          {
            "id": 1322,
            "name": "AIDS (HIV Mechanism) & Cancer",
            "question_count": 6
          }
        ]
      },
      {
        "id": 68,
        "name": "Microbes in Human Welfare",
        "class_level": 12,
        "order_index": 27,
        "question_count": 32,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 14,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 389,
            "name": "Microbes in Household & Industrial Product",
            "question_count": 2
          },
          {
            "id": 390,
            "name": "Microbes in Sewage Treatment",
            "question_count": 1
          },
          {
            "id": 391,
            "name": "Microbes as Biocontrol Agents",
            "question_count": 2
          },
          {
            "id": 1323,
            "name": "Microbes in Household Products (LAB, Fermentation)",
            "question_count": 3
          },
          {
            "id": 1324,
            "name": "Microbes in Industrial Products (Antibiotics, Beverages, Enzymes, Bioactive Molecules)",
            "question_count": 14
          },
          {
            "id": 1325,
            "name": "Microbes in Sewage Treatment (Primary & Secondary BOD)",
            "question_count": 5
          },
          {
            "id": 1326,
            "name": "Microbes in Biogas Production, Biocontrol Agents & Biofertilisers",
            "question_count": 5
          }
        ]
      },
      {
        "id": 74,
        "name": "Biotechnology: Principles and Processes",
        "class_level": 12,
        "order_index": 28,
        "question_count": 57,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 38,
          "medium": 11,
          "hard": 8
        },
        "topics": [
          {
            "id": 417,
            "name": "Tools of Recombinant DNA Technology",
            "question_count": 5
          },
          {
            "id": 418,
            "name": "Processes of Recombinant DNA Technology",
            "question_count": 4
          },
          {
            "id": 1327,
            "name": "Principles of Biotechnology & Tools of rDNA (Restriction Enzymes)",
            "question_count": 12
          },
          {
            "id": 1328,
            "name": "Cloning Vectors (pBR322, Ori, Selectable Markers, Ti Plasmid)",
            "question_count": 11
          },
          {
            "id": 1329,
            "name": "Competent Host & Methods of Gene Transfer (Microinjection, Biolistics)",
            "question_count": 3
          },
          {
            "id": 1330,
            "name": "Isolation of DNA & Gel Electrophoresis",
            "question_count": 11
          },
          {
            "id": 1331,
            "name": "PCR Amplification & DNA Polymerase (Taq)",
            "question_count": 6
          },
          {
            "id": 1332,
            "name": "Bioreactors & Downstream Processing",
            "question_count": 5
          }
        ]
      },
      {
        "id": 75,
        "name": "Biotechnology and its Applications",
        "class_level": 12,
        "order_index": 29,
        "question_count": 37,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 18,
          "medium": 11,
          "hard": 8
        },
        "topics": [
          {
            "id": 422,
            "name": "Biotechnological Application in Agriculture",
            "question_count": 3
          },
          {
            "id": 423,
            "name": "Biotechnological Application in Medicine",
            "question_count": 1
          },
          {
            "id": 424,
            "name": "Ethical Issues",
            "question_count": 1
          },
          {
            "id": 1333,
            "name": "Biotechnological Applications in Agriculture (Bt Cotton & RNAi Pest Resistance)",
            "question_count": 9
          },
          {
            "id": 1334,
            "name": "Applications in Medicine (Humulin / Recombinant Insulin)",
            "question_count": 5
          },
          {
            "id": 1335,
            "name": "Gene Therapy (ADA Deficiency) & Molecular Diagnosis (PCR, ELISA)",
            "question_count": 12
          },
          {
            "id": 1336,
            "name": "Transgenic Animals & Ethical Issues (GEAC, Biopiracy)",
            "question_count": 6
          }
        ]
      },
      {
        "id": 67,
        "name": "Organisms and Populations",
        "class_level": 12,
        "order_index": 30,
        "question_count": 47,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 21,
          "medium": 18,
          "hard": 8
        },
        "topics": [
          {
            "id": 385,
            "name": "Major Biomes, Abiotic Factors and Responses to Abiotic Factors",
            "question_count": 6
          },
          {
            "id": 386,
            "name": "Adaptations",
            "question_count": 4
          },
          {
            "id": 387,
            "name": "Population Attributes, Population Growth and Life History Variation",
            "question_count": 6
          },
          {
            "id": 388,
            "name": "Population Interactions",
            "question_count": 5
          },
          {
            "id": 1337,
            "name": "Populations Attributes (Age Pyramids, Birth/Death Rates)",
            "question_count": 5
          },
          {
            "id": 1338,
            "name": "Population Growth Models (Exponential & Logistic Equations)",
            "question_count": 7
          },
          {
            "id": 1339,
            "name": "Population Interactions (Mutualism, Competition, Predation, Parasitism, Commensalism, Amensalism)",
            "question_count": 14
          }
        ]
      },
      {
        "id": 66,
        "name": "Ecosystem",
        "class_level": 12,
        "order_index": 31,
        "question_count": 43,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 19,
          "medium": 16,
          "hard": 8
        },
        "topics": [
          {
            "id": 378,
            "name": "Ecosystem-Structure And Function",
            "question_count": 8
          },
          {
            "id": 379,
            "name": "Productivity",
            "question_count": 1
          },
          {
            "id": 380,
            "name": "Decomposition",
            "question_count": 1
          },
          {
            "id": 381,
            "name": "Energy Flow & Ecological Pyramids",
            "question_count": 4
          },
          {
            "id": 382,
            "name": "Ecological Succession",
            "question_count": 5
          },
          {
            "id": 383,
            "name": "Nutrient Cycling",
            "question_count": 6
          },
          {
            "id": 384,
            "name": "Ecosystem Services",
            "question_count": 1
          },
          {
            "id": 1340,
            "name": "Ecosystem Structure & Productivity (GPP, NPP, Secondary)",
            "question_count": 5
          },
          {
            "id": 1341,
            "name": "Decomposition Steps & Factors",
            "question_count": 5
          },
          {
            "id": 1342,
            "name": "Energy Flow (10% Law, Food Chains & Food Webs)",
            "question_count": 3
          },
          {
            "id": 1343,
            "name": "Ecological Pyramids (Number, Biomass & Energy)",
            "question_count": 4
          }
        ]
      },
      {
        "id": 73,
        "name": "Biodiversity and Conservation",
        "class_level": 12,
        "order_index": 32,
        "question_count": 42,
        "one_liner_count": 14,
        "question_counts": {
          "easy": 24,
          "medium": 10,
          "hard": 8
        },
        "topics": [
          {
            "id": 414,
            "name": "Biodiversity & Patterns of Biodiversity",
            "question_count": 7
          },
          {
            "id": 415,
            "name": "Importance & Loss of Biodiverstiy",
            "question_count": 2
          },
          {
            "id": 416,
            "name": "Biodiverstiy Conservation",
            "question_count": 5
          },
          {
            "id": 1344,
            "name": "Levels & Patterns of Biodiversity (Latitudinal Gradient & Species-Area Relationship)",
            "question_count": 5
          },
          {
            "id": 1345,
            "name": "Importance & Loss of Biodiversity (Evil Quartet)",
            "question_count": 10
          },
          {
            "id": 1346,
            "name": "In-Situ & Ex-Situ Conservation (Hotspots, Biosphere Reserves, Sacred Groves)",
            "question_count": 13
          }
        ]
      }
    ]
  }
];
