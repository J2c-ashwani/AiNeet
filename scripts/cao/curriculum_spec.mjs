/**
 * Canonical NTA NEET-UG + Rationalized NCERT (Class 11 & 12) Curriculum Specification.
 * Authored under CAO & Senior NTA NEET Content Architect standard.
 */

export const CHAPTER_RENAMES = [
  { subjectId: 1, from: 'Wave Motion', to: 'Waves' },
  { subjectId: 1, from: 'Centre of Mass and System of Particles & Rotational Motion', to: 'System of Particles and Rotational Motion' },
  { subjectId: 2, from: 'Atomic Structure', to: 'Structure of Atom' },
  { subjectId: 2, from: 'd- and f- Block Elements', to: 'The d- and f-Block Elements' },
  { subjectId: 2, from: 'Organic Chemistry - Some basic Principles and Techniques', to: 'Organic Chemistry: Some Basic Principles and Techniques' },
  { subjectId: 3, from: 'Genetics and Evolution', to: 'Evolution' },
];

// Canonical topic duplicate merges: within (subjectId, chapterName), merge oldTopic -> canonicalTopic
export const TOPIC_MERGES = [
  { subjectId: 2, chapter: 'Equilibrium', from: 'Solubility And Solubility Product', to: 'Solubility and Solubility Product' },
  { subjectId: 2, chapter: 'Solutions', from: 'Ideal And Non-Ideal Solutions', to: 'Ideal and Non-Ideal Solutions' },
  { subjectId: 2, chapter: 'Some Basic Concepts of Chemistry', from: 'Empirical And Molecular Formula', to: 'Empirical and Molecular Formula' },
  { subjectId: 2, chapter: 'Some Basic Concepts of Chemistry', from: 'Stoichiometry And Stoichiometric Calculations', to: 'Stoichiometry and Stoichiometric Calculations' },
  { subjectId: 2, chapter: 'Some Basic Concepts of Chemistry', from: 'Mole', to: 'Mole Concept' },
  { subjectId: 2, chapter: 'Chemical Kinetics', from: 'Temperature Dependence of Reaction Rate', to: 'Temperature Dependence of Rate & Arrhenius Equation' },
  { subjectId: 2, chapter: 'Chemical Kinetics', from: 'Temperature Dependence of Rate', to: 'Temperature Dependence of Rate & Arrhenius Equation' },
  { subjectId: 2, chapter: 'Coordination Compounds', from: 'Nomenclature', to: 'Nomenclature of Coordination Compounds' },
  { subjectId: 2, chapter: 'Coordination Compounds', from: 'Isomerism', to: 'Isomerism in Coordination Compounds' },
  { subjectId: 2, chapter: 'Coordination Compounds', from: 'Isomerism In Coordination Compounds', to: 'Isomerism in Coordination Compounds' },
  { subjectId: 2, chapter: 'Coordination Compounds', from: 'Coordination Compounds', to: 'Important Terms in Coordination Compounds' },
  { subjectId: 2, chapter: 'Amines', from: 'Chemical Reactions of Amines', to: 'Chemical Reactions of Amines & Anilines' },
  { subjectId: 2, chapter: 'Equilibrium', from: 'Acids and Bases', to: 'Acids, Bases & Ionisation Concepts (Arrhenius, Bronsted, Lewis)' },
  { subjectId: 2, chapter: 'Equilibrium', from: 'Different Theory For Acid And Base', to: 'Acids, Bases & Ionisation Concepts (Arrhenius, Bronsted, Lewis)' },
  { subjectId: 2, chapter: 'Thermodynamics', from: 'Second Law of Thermodynamics (Spontaneity)', to: 'Spontaneity, Entropy & Second Law' },
  { subjectId: 2, chapter: 'Thermodynamics', from: 'Spontaneity and Entropy', to: 'Spontaneity, Entropy & Second Law' },
];

export const CURRICULUM = [
  // ═══════════════════════════════════════════════════════════
  // PHYSICS (subject_id = 1) — 28 Rationalized NCERT Chapters
  // ═══════════════════════════════════════════════════════════
  {
    subjectId: 1, classLevel: 11, orderIndex: 1, name: 'Units and Measurement',
    topics: [
      'SI Units, Fundamental & Derived Quantities',
      'Dimensions & Dimensional Formulas',
      'Dimensional Analysis (Homogeneity & Deducing Relations)',
      'Significant Figures & Rounding Off Rules',
      'Errors in Measurement (Absolute, Relative & Combination)',
      'Vernier Callipers & Screw Gauge (Least Count & Zero Error)',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 2, name: 'Motion in a Straight Line',
    topics: [
      'Distance, Displacement, Average Speed & Velocity',
      'Instantaneous Velocity & Acceleration (Calculus Applications)',
      'Equations of Uniformly Accelerated Motion',
      'Motion Under Gravity (Free Fall & Vertical Projection)',
      'Displacement in nth Second & Stopping Distance',
      'Kinematical Graphs (x-t, v-t, a-t & Area/Slope)',
      'Relative Velocity in One Dimension',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 3, name: 'Motion in a Plane',
    topics: [
      'Scalars, Vectors, Unit Vectors & Resolution',
      'Scalar (Dot) & Vector (Cross) Products',
      'Motion in a Plane with Constant Acceleration',
      'Ground-to-Ground Projectile Motion (Time, Height, Range)',
      'Horizontal Projectile, Inclined Plane & Equation of Trajectory',
      'Relative Velocity in 2D (River-Boat & Rain-Umbrella)',
      'Uniform Circular Motion & Centripetal Acceleration',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 4, name: 'Laws of Motion',
    topics: [
      "Newton's First & Second Laws, Impulse & Momentum",
      "Newton's Third Law & Conservation of Linear Momentum",
      'Equilibrium of Concurrent Forces & Tension',
      'Connected Blocks, Pulleys & Atwood Machine',
      'Pseudo Force & Apparent Weight in Lift',
      'Static, Limiting & Kinetic Friction (Horizontal & Inclined)',
      'Dynamics of Circular Motion & Banking of Roads',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 5, name: 'Work, Energy and Power',
    topics: [
      'Work Done by Constant & Variable Forces',
      'Kinetic Energy & Work-Energy Theorem',
      'Conservative Forces & Potential Energy (Gravitational & Spring)',
      'Conservation of Mechanical Energy & Vertical Circular Motion',
      'Power, Instantaneous Power & Efficiency',
      'Elastic & Inelastic Collisions (1D & 2D, Coefficient of Restitution)',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 6, name: 'System of Particles and Rotational Motion',
    topics: [
      'Centre of Mass & Motion of Centre of Mass',
      'Torque, Couple & Angular Momentum',
      'Conservation of Angular Momentum & Equilibrium of Rigid Bodies',
      'Moment of Inertia & Parallel / Perpendicular Axes Theorems',
      'Rotational Kinematics, Kinetic Energy & Dynamics (tau = I alpha)',
      'Rolling Motion Without Slipping on Horizontal & Inclined Planes',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 7, name: 'Gravitation',
    topics: [
      "Newton's Universal Law of Gravitation & Superposition",
      'Acceleration Due to Gravity (Variation with Altitude & Depth)',
      'Gravitational Field Intensity & Potential',
      'Gravitational Potential Energy & Escape Velocity',
      'Orbital Velocity, Time Period & Energy of Satellites',
      "Kepler's Laws of Planetary Motion",
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 8, name: 'Mechanical Properties of Solids',
    topics: [
      'Stress and Strain (Tensile, Compressive & Volumetric)',
      "Hooke's Law & Stress-Strain Curve",
      "Young's Modulus & Elongation of Loaded Wire",
      'Shear Modulus, Bulk Modulus & Poisson Ratio',
      'Elastic Potential Energy Stored in a Stretched Wire',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 9, name: 'Mechanical Properties of Fluids',
    topics: [
      "Hydrostatic Pressure, Pascal's Law & Buoyancy",
      'Equation of Continuity & Streamline Flow',
      "Bernoulli's Equation, Venturimeter & Torricelli's Law",
      "Viscosity, Stokes' Law & Terminal Velocity",
      'Surface Tension, Surface Energy & Work in Droplets',
      'Excess Pressure in Bubbles & Capillary Rise',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 10, name: 'Thermal Properties of Matter',
    topics: [
      'Temperature Scales & Thermal Expansion (Linear, Area, Volume)',
      'Calorimetry (Principle of Calorimetry & Specific Heat)',
      'Change of State & Latent Heat',
      'Heat Transfer (Conduction & Thermal Resistance in Series/Parallel)',
      "Radiation, Stefan-Boltzmann Law, Wien's Law & Newton's Law of Cooling",
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 11, name: 'Thermodynamics',
    topics: [
      'Thermal Equilibrium, Zeroth Law & Thermodynamic State Variables',
      'Internal Energy & First Law of Thermodynamics',
      'Work Done (P-V Curve & Indicator Diagrams)',
      'Thermodynamic Processes (Isothermal, Adiabatic, Isobaric, Isochoric)',
      'Second Law of Thermodynamics & Heat Engines',
      "Carnot's Engine & Refrigerator (Efficiency & COP)",
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 12, name: 'Kinetic Theory',
    topics: [
      'Ideal Gas Equation & Gas Laws (Boyle, Charles, Dalton)',
      'Kinetic Theory of an Ideal Gas & Pressure Relation',
      'RMS Speed, Average Speed & Most Probable Speed',
      'Average Kinetic Energy & Temperature',
      'Degrees of Freedom, Law of Equipartition & Specific Heats (Cp, Cv, gamma)',
      'Mean Free Path',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 13, name: 'Oscillations',
    topics: [
      'Simple Harmonic Motion (Equation, Phase & Amplitude)',
      'Velocity, Acceleration & Force Law in SHM',
      'Energy in SHM (Kinetic, Potential & Total)',
      'Oscillations Due to a Spring (Series & Parallel Springs)',
      'The Simple Pendulum & Time Period',
      'Superposition of SHMs & Damped / Forced Oscillations',
    ],
  },
  {
    subjectId: 1, classLevel: 11, orderIndex: 14, name: 'Waves',
    topics: [
      'Transverse & Longitudinal Waves (Progressive Wave Equation)',
      'Speed of Transverse Wave on String & Sound in Gases (Newton/Laplace)',
      'Principle of Superposition, Reflection & Phase Change',
      'Standing Waves on Strings & Harmonics',
      'Organ Pipes (Open & Closed) & Resonance Tube',
      'Beats & Doppler Concept Basics',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 15, name: 'Electric Charges and Fields',
    topics: [
      'Charging Methods & Quantization / Conservation of Charge',
      "Coulomb's Law & Principle of Superposition",
      'Electric Field & Electric Field Lines',
      'Electric Dipole (Axial, Equatorial Field & Torque in Uniform/Non-Uniform Field)',
      "Electric Flux & Gauss's Law Applications",
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 16, name: 'Electrostatic Potential and Capacitance',
    topics: [
      'Electrostatic Potential, Potential Difference & Point Charge / Shell',
      'Potential & Potential Energy of Electric Dipole & System of Charges',
      'Equipotential Surfaces & Relation Between E and V',
      'Conductors, Electrostatic Shielding & Dielectrics',
      'Parallel Plate Capacitor & Effect of Dielectric Slab',
      'Combination of Capacitors (Series/Parallel), Common Potential & Energy Stored',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 17, name: 'Current Electricity',
    topics: [
      'Electric Current (Equation)',
      'Current Density',
      'Electric Current (Drift Velocity)',
      'Electric Current (Mobility)',
      'Resistivity & Conductivity',
      'Electrical Resistance (Temperature Dependence & Resistivity)',
      'Colour Coding of Resistances',
      'Combination of Resistors (Series and Parallel)',
      'Equivalent Resistance (Complex Circuits)',
      'Voltage Division and Current Division Rule',
      'Emf of Cell (Equivalent Emf/Internal Resistance)',
      "Kirchhoff's Rules (Loop Rule)",
      'Wheatstone Bridge',
      'Meter Bridge',
      'Potentiometer',
      'Electrical Energy/Power',
      'Heating Effect of Current',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 18, name: 'Moving Charges and Magnetism',
    topics: [
      'Magnetic Force (Direction and Properties)',
      'Motion of Charged Particle in Magnetic & Crossed Fields',
      'Magnetic Force on Current-Carrying Conductor',
      'Biot-Savart Law & Circular Loop / Arc Field',
      'Magnetic Field (Thin Straight Conductor)',
      "Ampere's Circuital Law",
      'Solenoid and Toroid',
      'Force Between Parallel Current-Carrying Conductors',
      'Current Loop as Magnetic Dipole & Moving Coil Galvanometer (Ammeter/Voltmeter)',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 19, name: 'Magnetism and Matter',
    topics: [
      'Bar Magnet (Magnetic Dipole Moment, Field & Torque)',
      'Bar Magnet (Angular SHM, Tangent Law)',
      "Magnetism and Gauss's Law",
      'Magnetic Intensity, Magnetic Susceptibility & Permeability',
      'Diamagnetism, Paramagnetism, Ferromagnetism & Curie Law',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 20, name: 'Electromagnetic Induction',
    topics: [
      'Magnetic Flux',
      "Faraday's Law (Lenz's Law)",
      'Motional EMF & Induced Electric Field',
      'Self-Inductance',
      'Inductor (Energy Stored)',
      'Mutual Inductance (Coaxial Solenoids) & AC Generator',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 21, name: 'Alternating Current',
    topics: [
      'RMS & Average Value of AC',
      'AC Voltage on Resistor, Inductor & Capacitor (Reactance)',
      'LCR Circuit (Phasor Diagram & Phase Relationship)',
      'LCR Circuit (Impedance & Series Resonance)',
      'Power Factor & Wattless Current in AC Circuits',
      'LC Oscillations & Transformers',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 22, name: 'Electromagnetic Waves',
    topics: [
      'Displacement Current & Maxwell-Ampere Law',
      'Characteristics of EM Waves (Transverse Nature & Phase)',
      'Relation Between E, B and Speed of Light',
      'Energy Density, Intensity & Radiation Pressure of EM Wave',
      'Electromagnetic Spectrum (Radio to Gamma Waves & Uses)',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 23, name: 'Ray Optics and Optical Instruments',
    topics: [
      'Reflection & Spherical Mirrors (Mirror Formula & Magnification)',
      "Refraction, Snell's Law & Apparent Depth",
      'Total Internal Reflection (Critical Angle & Optical Fibres)',
      "Refraction at Spherical Surfaces & Lens Maker's Formula",
      'Thin Lens Formula, Power & Combination of Lenses/Mirror',
      'Prism Refraction, Minimum Deviation & Dispersion',
      'Optical Instruments (Simple/Compound Microscope & Telescope)',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 24, name: 'Wave Optics',
    topics: [
      "Huygens' Principle & Reflection/Refraction of Plane Waves",
      'Coherent Sources & Interference (Intensity & Phase Difference)',
      'YDSE (Positions, Fringe Width & Shape of Fringes)',
      'Diffraction at Single Slit & Resolving Power',
      "Polarisation by Reflection (Brewster's Law & Malus Law)",
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 25, name: 'Dual Nature of Radiation and Matter',
    topics: [
      'Electron Emission & Particle Nature of Light (Photons)',
      'Experimental Photoelectric Effect (Photocurrent & Stopping Potential)',
      "Einstein's Photoelectric Equation & Work Function Graphs",
      'de Broglie Wavelength & Matter Waves (Charged Particles & Potentials)',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 26, name: 'Atoms',
    topics: [
      'Thomson & Rutherford Alpha-Scattering Nuclear Model',
      'Bohr Model (Postulates, Radius & Velocity in nth Orbit)',
      'Bohr Model (Energy of Electron, Excitation & Ionisation)',
      'Hydrogen Spectrum (Lyman, Balmer, Paschen Series)',
      "de-Broglie's Explanation of Bohr's Quantization & Limitations",
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 27, name: 'Nuclei',
    topics: [
      'Composition, Size & Nuclear Density',
      'Mass-Energy Equivalence & Nuclear Binding Energy Curve',
      'Nuclear Force & Stability',
      'Radioactivity (Alpha/Beta/Gamma Decay & Decay Law)',
      'Half-Life, Mean-Life & Activity Calculations',
      'Nuclear Energy (Fission, Fusion & Chain Reaction)',
    ],
  },
  {
    subjectId: 1, classLevel: 12, orderIndex: 28, name: 'Semiconductor Electronics',
    topics: [
      'Energy Bands (Conductors, Insulators & Intrinsic/Extrinsic Semiconductors)',
      'P-N Junction Formation (Depletion Layer & Barrier Potential)',
      'Semiconductor Diode (Forward & Reverse Bias Characteristics)',
      'Junction Diode as Half-Wave & Full-Wave Rectifier',
      'Special Purpose Diodes (Zener Diode, Photodiode, LED, Solar Cell)',
      'Digital Electronics and Logic Gates (AND, OR, NOT, NAND, NOR)',
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // CHEMISTRY (subject_id = 2) — 20 NTA NEET Chapters
  // ═══════════════════════════════════════════════════════════
  {
    subjectId: 2, classLevel: 11, orderIndex: 1, name: 'Some Basic Concepts of Chemistry',
    topics: [
      "Laws of Chemical Combination & Dalton's Atomic Theory",
      'Atomic/Molecular Mass & Mole Concept',
      'Percentage Composition, Empirical and Molecular Formula',
      'Stoichiometry and Stoichiometric Calculations (Limiting Reagent)',
      'Concentration Terms (Molarity, Molality, Mole Fraction & Normality)',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 2, name: 'Structure of Atom',
    topics: [
      'Subatomic Particles, Isotopes, Isobars & Electromagnetic Spectrum',
      'Photoelectric Effect & Atomic Line Spectra of Hydrogen',
      "Bohr's Model For Hydrogen Atom (Radius, Energy & Limitations)",
      'de Broglie Wavelength & Heisenberg Uncertainty Principle',
      'Quantum Mechanical Model, Quantum Numbers & Shapes of Orbitals',
      'Electronic Configuration (Aufbau, Pauli, Hund & Half-Filled Stability)',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 3, name: 'Classification of Elements and Periodicity in Properties',
    topics: [
      'Modern Periodic Law & IUPAC Nomenclature (Z > 100)',
      'Electronic Configuration & s, p, d, f-Block Classification',
      'Periodic Trends in Atomic, Ionic & Isoelectronic Radii',
      'Ionisation Enthalpy & Successive IE Exceptions',
      'Electron Gain Enthalpy & Electronegativity',
      'Valency, Diagonal Relationship & Acid-Base Nature of Oxides',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 4, name: 'Chemical Bonding and Molecular Structure',
    topics: [
      'Kossel-Lewis Approach, Octet Rule & Formal Charge',
      "Ionic Bond, Lattice Enthalpy & Fajan's Rules",
      'Bond Parameters (Bond Length, Angle, Energy & Resonance)',
      'VSEPR Theory & Geometry/Shapes of Molecules',
      'Valence Bond Theory & Hybridisation (sp to sp3d2)',
      'Molecular Orbital Theory (Bond Order & Magnetic Character)',
      'Dipole Moment & Hydrogen Bonding (Inter/Intramolecular)',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 5, name: 'Thermodynamics',
    topics: [
      'Thermodynamic Terms, State Functions & Extensive/Intensive Properties',
      'First Law, Pressure-Volume Work & Expansion of Gas',
      'Enthalpy Change, Heat of Reaction (Delta H vs Delta U) & Bomb Calorimeter',
      "Hess's Law & Bond/Combustion/Lattice Enthalpies",
      'Spontaneity, Entropy & Second Law',
      'Gibbs Energy Change & Equilibrium Constant Relation',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 6, name: 'Equilibrium',
    topics: [
      'Physical & Chemical Equilibrium, Kp vs Kc',
      'Application of Equilibrium Constant & Relationship Between K, Q and Delta G',
      "Le Chatelier's Principle (Concentration, Pressure, Temperature)",
      'Acids, Bases & Ionisation Concepts (Arrhenius, Bronsted, Lewis)',
      'pH Calculation (Strong/Weak Acids, Polyprotic & Mixtures)',
      'Buffer Solutions & Salt Hydrolysis',
      'Solubility and Solubility Product (Common Ion Effect)',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 7, name: 'Redox Reactions',
    topics: [
      'Classical & Electronic Concepts of Oxidation-Reduction',
      'Oxidation Number & Rules (Paradox Cases: H2SO5, CrO5, S4O6^2-)',
      'Types of Redox Reaction (Disproportionation & Comproportionation)',
      'Balancing of Redox Reactions (Oxidation Number & Ion-Electron Method)',
      'Redox Titrations & Electrode Potential Applications',
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 8, name: 'Organic Chemistry: Some Basic Principles and Techniques',
    topics: [
      'Classification & IUPAC Nomenclature of Organic Compounds',
      'Structural & Stereoisomerism Basics',
      'Electronic Effects (Inductive, Resonance, Electromeric & Hyperconjugation)',
      'Reaction Intermediates (Carbocations, Carbanions, Free Radicals & Electrophiles)',
      'Acidity/Basicity Order Using Electronic Effects',
      'Methods of Purification (Distillation, Chromatography, Crystallisation)',
      "Qualitative & Quantitative Analysis (Lassaigne's Test, Dumas, Kjeldahl, Carius)",
    ],
  },
  {
    subjectId: 2, classLevel: 11, orderIndex: 9, name: 'Hydrocarbons',
    topics: [
      'Preparation & Physical Properties of Alkanes',
      'Conformations of Ethane & Chemical Properties of Alkanes (Halogenation)',
      'Preparation of Alkenes & Geometrical Isomerism',
      'Chemical Properties of Alkenes (Markovnikov, Peroxide Effect, Ozonolysis, Test)',
      'Preparation & Acidic/Addition Reactions of Alkynes',
      'Aromatic Hydrocarbons (Huckel Rule & Electrophilic Substitution in Benzene)',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 10, name: 'Solutions',
    topics: [
      'Concentration Expression of Binary Solutions',
      "Solubility of Gases in Liquids & Henry's Law",
      "Vapour Pressure of Liquid Solutions & Raoult's Law",
      'Ideal and Non-Ideal Solutions (Positive/Negative Deviations & Azeotropes)',
      'Colligative Properties (RLVP, Elevation in BP, Depression in FP, Osmotic Pressure)',
      "Abnormal Molar Mass & van't Hoff Factor",
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 11, name: 'Electrochemistry',
    topics: [
      'Galvanic Cells, Standard Electrode Potential & Electrochemical Series',
      'Nernst Equation & Relation Between EMF and Gibbs Energy',
      'Conductance, Specific/Molar Conductivity & Cell Constant',
      "Variation of Conductivity with Dilution & Kohlrausch's Law",
      "Electrolytic Cells, Products of Electrolysis & Faraday's Laws",
      'Batteries, Fuel Cells & Corrosion',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 12, name: 'Chemical Kinetics',
    topics: [
      'Rate of Reaction, Rate Law & Molecularity vs Order',
      'Experimental Determination of Order & Rate Constant Units',
      'Integrated Rate Equations & Half-Life (Zero & First Order)',
      'Pseudo-First Order Reactions',
      'Temperature Dependence of Rate & Arrhenius Equation',
      'Activation Energy, Potential Energy Curve & Effect of Catalyst',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 13, name: 'The d- and f-Block Elements',
    topics: [
      'Electronic Configuration & General Trends (Radii, IE, Melting Point)',
      'Variable Oxidation States, Electrode Potentials & Disproportionation',
      'Magnetic Moment, Coloured Ions, Catalytic & Interstitial Properties',
      'Preparation, Properties & Reactions of K2Cr2O7 and KMnO4',
      'The Lanthanoids (Configuration, Oxidation States & Lanthanoid Contraction)',
      'The Actinoids & Comparison with Lanthanoids',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 14, name: 'Coordination Compounds',
    topics: [
      "Werner's Theory & Important Terms (Denticity, Chelation, Ambidentate Ligands)",
      'IUPAC Nomenclature of Coordination Compounds',
      'Isomerism in Coordination Compounds (Structural & Stereoisomerism)',
      'Valence Bond Theory (Hybridisation & Magnetic Moment)',
      'Crystal / Ligand Field Theory (Octahedral, Tetrahedral, Colour & Spectrochemical Series)',
      'Stability, Metal Carbonyls & Applications of Coordination Compounds',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 15, name: 'The p-Block Elements',
    topics: [
      'Group 13 Elements (Boron Family Trends & Inert Pair Effect)',
      'Group 14 Elements & Allotropes of Carbon',
      'Group 15 Elements (Hydrides, Halides & Oxides)',
      'Group 16 Elements & Oxoacids of Sulphur',
      'Group 17 Elements (Halogens, Interhalogens & Oxoacids)',
      'Group 18 Elements (Noble Gases & Xenon Fluorides/Oxides)',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 16, name: 'Haloalkanes and Haloarenes',
    topics: [
      'Classification & Nature of C-X Bond',
      'Preparation of Haloalkanes & Haloarenes (Sandmeyer, Swarts, Finkelstein)',
      'SN1 and SN2 Mechanisms & Stereochemical Aspects (Optical Activity)',
      'Elimination (Dehydrohalogenation / Zaitsev Rule) & Wurtz/Grignard Reactions',
      'Electrophilic & Nucleophilic Substitution in Haloarenes',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 17, name: 'Alcohols, Phenols and Ethers',
    topics: [
      'Preparation of Alcohols (Hydroboration, Grignard, Reduction)',
      'Properties & Distinction Tests of Alcohols (Lucas Test, Dehydration, Oxidation)',
      'Preparation & Acidic Strength of Phenols (Substituent Effects)',
      'Named Reactions of Phenols (Kolbe, Reimer-Tiemann, Nitration, Bromination)',
      'Preparation of Ethers (Williamson Synthesis) & Cleavage with HI',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 18, name: 'Aldehydes, Ketones and Carboxylic Acids',
    topics: [
      'Preparation of Aldehydes & Ketones (Rosenmund, Stephen, Etard, Gattermann-Koch)',
      'Nucleophilic Addition Reactions (HCN, Grignard, Alcohols, NH2-G Derivatives)',
      "Oxidation, Reduction & Distinction Tests (Tollen's, Fehling, Iodoform, Clemmensen, Wolff-Kishner)",
      'Aldol, Cross-Aldol & Cannizzaro Reactions',
      'Carboxylic Acids (Preparation, Acidic Strength Order, HVZ & Esterification)',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 19, name: 'Amines',
    topics: [
      'Classification & Preparation of Amines (Gabriel Phthalimide, Hofmann Bromamide)',
      'Basic Strength of Aliphatic & Aromatic Amines (Gas vs Aqueous Phase)',
      'Chemical Reactions of Amines (Hinsberg Test, Carbylamine, Acylation)',
      'Electrophilic Substitution in Aniline (Bromination, Nitration, Sulphonation)',
      'Diazonium Salts (Preparation, Sandmeyer, Gattermann & Coupling Reactions)',
    ],
  },
  {
    subjectId: 2, classLevel: 12, orderIndex: 20, name: 'Biomolecules',
    topics: [
      'Monosaccharides & Structure/Reactions of Glucose and Fructose',
      'Disaccharides & Polysaccharides (Sucrose, Maltose, Lactose, Starch, Cellulose)',
      'Amino Acids, Zwitterion & Structure/Denaturation of Proteins',
      'Enzymes & Mechanism of Action',
      'Vitamins (Classification, Sources & Deficiency Diseases)',
      'Nucleic Acids (DNA, RNA, Nucleosides, Nucleotides & Base Pairing)',
    ],
  },

  // ═══════════════════════════════════════════════════════════
  // BIOLOGY (subject_id = 3) — 32 Rationalized NCERT Chapters
  // ═══════════════════════════════════════════════════════════
  {
    subjectId: 3, classLevel: 11, orderIndex: 1, name: 'The Living World',
    topics: [
      'Characteristics of Living Organisms & Diversity',
      'Binomial Nomenclature & ICBN/ICZN Rules',
      'Taxonomic Categories & Hierarchy (Species to Kingdom)',
      'Taxonomical Aids & Herbariums / Botanical Gardens',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 2, name: 'Biological Classification',
    topics: [
      'Kingdom Systems (Two to Five Kingdom Classification)',
      'Kingdom Monera (Archaebacteria, Eubacteria & Mycoplasma)',
      'Kingdom Protista (Chrysophytes, Dinoflagellates, Euglenoids, Slime Moulds, Protozoans)',
      'Kingdom Fungi (Phycomycetes, Ascomycetes, Basidiomycetes, Deuteromycetes)',
      'Viruses, Viroids, Prions & Lichens',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 3, name: 'Plant Kingdom',
    topics: [
      'Systems of Classification (Artificial, Natural & Phylogenetic)',
      'Algae (Chlorophyceae, Phaeophyceae & Rhodophyceae)',
      'Bryophytes (Liverworts & Mosses)',
      'Pteridophytes (Classes, Heterospory & Seed Habit)',
      'Gymnosperms & Plant Life Cycles',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 4, name: 'Animal Kingdom',
    topics: [
      'Basis of Classification (Symmetry, Coelom, Segmentation & Notochord)',
      'Porifera, Coelenterata (Cnidaria) & Ctenophora',
      'Platyhelminthes, Aschelminthes & Annelida',
      'Arthropoda, Mollusca, Echinodermata & Hemichordata',
      'Chordata (Urochordata, Cephalochordata & Cyclostomata)',
      'Vertebrata Classes (Pisces, Amphibia, Reptilia, Aves, Mammalia)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 5, name: 'Morphology of Flowering Plants',
    topics: [
      'Root Systems, Regions & Modifications',
      'Stem & Leaf (Phyllotaxy, Venation & Modifications)',
      'Inflorescence (Racemose & Cymose)',
      'The Flower (Symmetry, Position of Ovary & Aestivation)',
      'Androecium & Gynoecium (Placentation Types)',
      'Fruit, Monocot/Dicot Seed & Floral Formula (Solanaceae, Brassicaceae, Fabaceae, Liliaceae)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 6, name: 'Anatomy of Flowering Plants',
    topics: [
      'Meristematic & Simple Permanent Tissues',
      'Complex Tissues (Xylem & Phloem)',
      'Tissue Systems (Epidermal, Ground & Vascular)',
      'Anatomy of Dicot & Monocot Root, Stem & Leaf',
      'Secondary Growth (Vascular Cambium & Cork Cambium)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 7, name: 'Structural Organisation in Animals',
    topics: [
      'Epithelial Tissue (Simple, Compound, Glandular & Cell Junctions)',
      'Connective Tissue (Loose, Dense & Specialised — Bone, Cartilage, Blood)',
      'Muscular & Neural Tissue',
      'Morphology & Anatomy of Frog (Digestive, Circulatory, Nervous, Reproductive)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 8, name: 'Cell: The Unit of Life',
    topics: [
      'Cell Theory & Overview of Prokaryotic vs Eukaryotic Cells',
      'Prokaryotic Cell (Cell Envelope, Mesosomes, Ribosomes & Inclusion Bodies)',
      'Cell Membrane (Fluid Mosaic Model) & Cell Wall',
      'Endomembrane System (ER, Golgi, Lysosomes & Vacuoles)',
      'Mitochondria & Plastids',
      'Ribosomes, Cytoskeleton, Cilia/Flagella, Centrosome & Nucleus (Chromosomes)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 9, name: 'Biomolecules',
    topics: [
      'Primary & Secondary Metabolites & Micromolecules',
      'Amino Acids & Proteins (Primary to Quaternary Structure)',
      'Polysaccharides & Nucleic Acids',
      'Lipids & Nature of Bond Linking Monomers',
      'Enzymes (Mechanism, Km, Factors, Inhibition & Classification)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 10, name: 'Cell Cycle and Cell Division',
    topics: [
      'Phases of Cell Cycle (G1, S, G2, G0 Quiescent Stage)',
      'Mitosis (Prophase to Telophase & Cytokinesis) & Significance',
      'Meiosis I (Prophase I Substages: Leptotene to Diakinesis)',
      'Meiosis II & Significance of Meiosis',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 11, name: 'Photosynthesis in Higher Plants',
    topics: [
      'Early Experiments & Site of Photosynthesis (Pigments)',
      'Light Reaction (PS I, PS II, Electron Transport & Photophosphorylation)',
      'Chemiosmotic Hypothesis (ATP Synthesis)',
      'Calvin Cycle (C3 Pathway)',
      'Hatch and Slack Pathway (C4 Plants) & Photorespiration (C2)',
      'Factors Affecting Photosynthesis (Blackman Law)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 12, name: 'Respiration in Plants',
    topics: [
      'Glycolysis (EMP Pathway) & Fermentation',
      'Link Reaction & Krebs Cycle (TCA Cycle)',
      'Electron Transport System (ETS) & Oxidative Phosphorylation',
      'Respiratory Balance Sheet, Amphibolic Pathway & Respiratory Quotient (RQ)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 13, name: 'Plant Growth and Development',
    topics: [
      'Growth Phases, Arithmetic/Geometric Growth & Differentiation/Dedifferentiation',
      'Plant Growth Regulators (Auxins & Gibberellins)',
      'Cytokinins, Ethylene & Abscisic Acid (ABA)',
      'Photoperiodism & Vernalisation',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 14, name: 'Breathing and Exchange of Gases',
    topics: [
      'Human Respiratory System & Mechanism of Breathing',
      'Respiratory Volumes and Capacities',
      'Exchange of Gases (Alveolar & Tissue Partial Pressures)',
      'Transport of O2 (Oxygen Dissociation Curve) & CO2',
      'Regulation of Respiration & Disorders (Asthma, Emphysema, Occupational)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 15, name: 'Body Fluids and Circulation',
    topics: [
      'Blood Plasma, Formed Elements (RBC, WBC Types, Platelets) & Blood Groups (ABO, Rh)',
      'Coagulation of Blood & Lymph',
      'Human Heart Structure, Conducting System & Cardiac Cycle',
      'Electrocardiogram (ECG PQRST Waves) & Double Circulation',
      'Regulation of Cardiac Activity & Circulatory Disorders',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 16, name: 'Excretory Products and their Elimination',
    topics: [
      'Modes of Excretion (Ammonotelism, Ureotelism, Uricotelism) & Human Excretory System',
      'Structure of Nephron & Urine Formation (Glomerular Filtration)',
      'Functions of Tubules (PCT, Loop of Henle, DCT, Collecting Duct)',
      'Counter-Current Mechanism & Concentration of Filtrate',
      'Regulation of Kidney Function (ADH, JGA/RAAS, ANF) & Disorders',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 17, name: 'Locomotion and Movement',
    topics: [
      'Types of Movement & Structure of Skeletal Muscle (Sarcomere, Actin, Myosin)',
      'Mechanism of Muscle Contraction (Sliding Filament Theory & Red/White Fibres)',
      'Axial Skeleton (Skull, Vertebral Column, Ribs & Sternum)',
      'Appendicular Skeleton (Pectoral, Pelvic Girdles & Limbs)',
      'Joints (Fibrous, Cartilaginous, Synovial) & Disorders (Myasthenia, Tetany, Arthritis, Gout)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 18, name: 'Neural Control and Coordination',
    topics: [
      'Neuron Structure, Types & Generation/Conduction of Nerve Impulse',
      'Synapse, Neurotransmitters & Saltatory Conduction',
      'Central Nervous System (Forebrain, Midbrain, Hindbrain & Reflex Arc)',
      'Sensory Organs (Eye & Ear Anatomy and Mechanism)',
    ],
  },
  {
    subjectId: 3, classLevel: 11, orderIndex: 19, name: 'Chemical Coordination and Integration',
    topics: [
      'Hypothalamus & Pituitary Gland Hormones',
      'Pineal, Thyroid, Parathyroid & Thymus Glands',
      'Adrenal Gland (Cortex & Medulla) & Pancreas (Insulin/Glucagon)',
      'Testis, Ovary, Heart/Kidney/GI Tract Hormones',
      'Mechanism of Hormone Action (Membrane vs Nuclear Receptors) & Disorders',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 20, name: 'Sexual Reproduction in Flowering Plants',
    topics: [
      'Pre-Fertilisation (Stamen, Microsporogenesis & Pollen Grain)',
      'Pistil, Megasporogenesis & Embryo Sac (7-Celled 8-Nucleate)',
      'Pollination (Types, Agents & Outbreeding Devices)',
      'Pollen-Pistil Interaction & Double Fertilisation (Triple Fusion)',
      'Endosperm, Embryo, Seed, Fruit, Apomixis & Polyembryony',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 21, name: 'Human Reproduction',
    topics: [
      'Male Reproductive System & Spermatogenesis',
      'Female Reproductive System & Oogenesis',
      'Menstrual Cycle (Hormonal Control & Phases)',
      'Fertilisation, Cleavage & Implantation',
      'Pregnancy, Placenta, Parturition & Lactation',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 22, name: 'Reproductive Health',
    topics: [
      'Population Explosion & Birth Control (Natural, Barrier, IUDs, Oral Pills, Surgical)',
      'MTP (Medical Termination of Pregnancy) & Amniocentesis',
      'Sexually Transmitted Infections (STIs)',
      'Infertility & Assisted Reproductive Technologies (IVF-ET, ZIFT, GIFT, ICSI, IUI)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 23, name: 'Principles of Inheritance and Variation',
    topics: [
      "Mendel's Laws of Inheritance (Monohybrid & Dihybrid Crosses)",
      'Deviations from Mendelism (Incomplete Dominance, Codominance, Multiple Alleles, Pleiotropy, Polygenic)',
      'Chromosomal Theory of Inheritance, Linkage & Recombination',
      'Sex Determination (Humans, Birds, Honey Bee)',
      'Mutation, Pedigree Analysis & Mendelian Disorders (Haemophilia, Sickle Cell, Thalassemia)',
      'Chromosomal Disorders (Down, Klinefelter & Turner Syndromes)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 24, name: 'Molecular Basis of Inheritance',
    topics: [
      'Structure of DNA & Packaging (Nucleosome)',
      'Search for Genetic Material (Griffith, Avery, Hershey-Chase)',
      'DNA Replication (Meselson-Stahl & Enzymes)',
      'Transcription (Prokaryotes & Eukaryotes Splicing/Capping/Tailing)',
      'Genetic Code & Translation (Protein Synthesis)',
      'Regulation of Gene Expression (Lac Operon)',
      'Human Genome Project (HGP) & DNA Fingerprinting (VNTR)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 25, name: 'Evolution',
    topics: [
      'Origin of Life (Oparin-Haldane & Miller Experiment)',
      'Evidences for Evolution (Paleontological, Homologous, Analogous, Embryological)',
      "Theories of Evolution (Lamarck, Darwin's Natural Selection & Mutation Theory)",
      'Adaptive Radiation & Industrial Melanism',
      'Hardy-Weinberg Principle & Factors Affecting Equilibrium',
      'Origin and Evolution of Man',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 26, name: 'Human Health and Diseases',
    topics: [
      'Common Infectious Diseases (Bacterial, Viral, Protozoan, Helminth, Fungal)',
      'Life Cycle of Plasmodium (Malaria)',
      'Innate & Acquired Immunity, Active/Passive & Antibodies',
      'Allergies, Autoimmunity & Lymphoid Organs',
      'AIDS (HIV Mechanism) & Cancer',
      'Drugs & Alcohol Abuse',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 27, name: 'Microbes in Human Welfare',
    topics: [
      'Microbes in Household Products (LAB, Fermentation)',
      'Microbes in Industrial Products (Antibiotics, Beverages, Enzymes, Bioactive Molecules)',
      'Microbes in Sewage Treatment (Primary & Secondary BOD)',
      'Microbes in Biogas Production, Biocontrol Agents & Biofertilisers',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 28, name: 'Biotechnology: Principles and Processes',
    topics: [
      'Principles of Biotechnology & Tools of rDNA (Restriction Enzymes)',
      'Cloning Vectors (pBR322, Ori, Selectable Markers, Ti Plasmid)',
      'Competent Host & Methods of Gene Transfer (Microinjection, Biolistics)',
      'Isolation of DNA & Gel Electrophoresis',
      'PCR Amplification & DNA Polymerase (Taq)',
      'Bioreactors & Downstream Processing',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 29, name: 'Biotechnology and its Applications',
    topics: [
      'Biotechnological Applications in Agriculture (Bt Cotton & RNAi Pest Resistance)',
      'Applications in Medicine (Humulin / Recombinant Insulin)',
      'Gene Therapy (ADA Deficiency) & Molecular Diagnosis (PCR, ELISA)',
      'Transgenic Animals & Ethical Issues (GEAC, Biopiracy)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 30, name: 'Organisms and Populations',
    topics: [
      'Organisms & Responses to Abiotic Factors',
      'Adaptations (Morphological, Physiological & Behavioural)',
      'Population Attributes (Age Pyramids, Birth & Death Rates)',
      'Population Growth Models (Exponential & Logistic Equations)',
      'Population Interactions (Mutualism, Competition, Predation, Parasitism, Commensalism)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 31, name: 'Ecosystem',
    topics: [
      'Ecosystem Structure & Productivity (GPP, NPP, Secondary)',
      'Decomposition Steps & Factors',
      'Energy Flow (10% Law, Food Chains & Food Webs)',
      'Ecological Pyramids (Number, Biomass & Energy)',
    ],
  },
  {
    subjectId: 3, classLevel: 12, orderIndex: 32, name: 'Biodiversity and Conservation',
    topics: [
      'Levels of Biodiversity (Genetic, Species & Ecological)',
      'Patterns of Biodiversity (Latitudinal Gradient & Species-Area Relationship)',
      'Importance & Loss of Biodiversity (The Evil Quartet)',
      'Biodiversity Conservation Strategies (In-Situ & Ex-Situ)',
      'Hotspots, Biosphere Reserves, National Parks & Sacred Groves',
    ],
  },
];
