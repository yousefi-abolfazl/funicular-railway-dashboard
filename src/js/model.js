  /* ========================================================================
     1. VERIFIED CONSTANTS, CATALOG & PRESETS (PURE MODEL — LANGUAGE-AGNOSTIC & HEADLESS)
     ======================================================================== */
  const SOFTWARE_META = Object.freeze({
    name: 'Funicular Engineering Dashboard',
    version: '3.0.0',
    releaseTag: 'v3.0.0',
    stdClause: 'BS EN 12930:2015 §6.3'
  });
  const G = 9.81;
  const IEC_MOTORS = [5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 400, 500, 630];
  const CHECK_IDS = [
    'CHK-01', 'CHK-02', 'CHK-03', 'CHK-04', 'CHK-05',
    'CHK-06', 'CHK-07', 'CHK-08', 'CHK-09', 'CHK-10', 'CHK-11', 'CHK-12'
  ];
  const TAB2_ROPE_CHECK_IDS = ['CHK-03', 'CHK-01', 'CHK-02', 'CHK-04', 'CHK-05', 'CHK-06'];
  const DESIGN_ENVELOPE_CASES = Object.freeze([
    Object.freeze({ id: 'asym_up',   code: 'n/0', scenarioKey: 'asym',      paxUpMode: 'cap',  paxDownMode: 'zero', snowPattern: 'both' }),
    Object.freeze({ id: 'asym_down', code: '0/n', scenarioKey: 'asym_down', paxUpMode: 'zero', paxDownMode: 'cap',  snowPattern: 'both' }),
    Object.freeze({ id: 'sym_full',  code: 'n/n', scenarioKey: 'sym',       paxUpMode: 'cap',  paxDownMode: 'cap',  snowPattern: 'both' }),
    Object.freeze({ id: 'sym_empty', code: '0/0', scenarioKey: 'sym_empty', paxUpMode: 'zero', paxDownMode: 'zero', snowPattern: 'both' })
  ]);
  const DESIGN_ENVELOPE_SNOW_CASES = Object.freeze([
    Object.freeze({ id: 'asym_up_snow1',   code: 'n+snow/0', scenarioKey: 'asym_up_snow1',   paxUpMode: 'cap',  paxDownMode: 'zero', snowPattern: 'car1' }),
    Object.freeze({ id: 'asym_down_snow2', code: '0/n+snow', scenarioKey: 'asym_down_snow2', paxUpMode: 'zero', paxDownMode: 'cap',  snowPattern: 'car2' }),
    Object.freeze({ id: 'sym_full_snow1',  code: 'n+snow/n', scenarioKey: 'sym_full_snow1',  paxUpMode: 'cap',  paxDownMode: 'cap',  snowPattern: 'car1' }),
    Object.freeze({ id: 'sym_full_snow2',  code: 'n/n+snow', scenarioKey: 'sym_full_snow2',  paxUpMode: 'cap',  paxDownMode: 'cap',  snowPattern: 'car2' }),
    Object.freeze({ id: 'sym_empty_snow1', code: '0+snow/0', scenarioKey: 'sym_empty_snow1', paxUpMode: 'zero', paxDownMode: 'zero', snowPattern: 'car1' }),
    Object.freeze({ id: 'sym_empty_snow2', code: '0/0+snow', scenarioKey: 'sym_empty_snow2', paxUpMode: 'zero', paxDownMode: 'zero', snowPattern: 'car2' })
  ]);
  const LOAD_DEPENDENT_CHECK_IDS = Object.freeze(['CHK-03', 'CHK-04', 'CHK-05', 'CHK-06', 'CHK-10']);
  const LOAD_DEPENDENT_CHECK_SET = new Set(LOAD_DEPENDENT_CHECK_IDS);
  const CHECK_STATUS_RANK = Object.freeze({ na: 0, pass: 1, warn: 2, fail: 3 });
  function getActiveCheckCount(isOpenLoop, isWindSheltered) {
    return CHECK_IDS.length - (isOpenLoop ? 1 : 0) - (isWindSheltered ? 1 : 0);
  }
  function selectChecksById(checks, ids) {
    const byId = new Map(checks.map(c => [c.id, c]));
    return ids.map(id => byId.get(id)).filter(Boolean);
  }

  // Single-source engineering limits, drivetrain/traction factors & search parameters
  const DESIGN_STD = {
    IEC_MAX_KW: IEC_MOTORS[IEC_MOTORS.length - 1],
    IEC_PEAK_DIVISOR: 1.6,
    TORQUE_KW_RPM_FACTOR: 9550,
    DRIVE_ASSUMPTIONS: {
      KS_IS_STANDARD_MANDATE: false,
      PEAK_DIVISOR_IS_STANDARD_MANDATE: false,
      IEC_CATALOG_IN_PROJECT_REFS: false,
      EN_RMS_CLAUSE: 'BS EN 12930 §9.2.1',
      EN_PEAK_CLAUSE: 'BS EN 12930 §9.2.2 (ref. EN 13223 / EN 13243, not in project refs)',
      GB_DRIVE_CLAUSE: 'GB 19402 §5.3.3 & §5.3.5',
      IEC_REF: 'IEC 60034-1 (not in project refs)'
    },
    BRAKE: {
      GB_FORCE_REDUCTION: 0.15,
      GB_REMAINING_FACTOR: 0.85,
      EN_LOCATION_CLAUSE: 'BS EN 12929-1 §10.2.1',
      EN_HOLD_DECEL_CLAUSE: 'BS EN 12929-1 §10.2.4',
      EN_UNFAVOURABLE_CLAUSE: 'BS EN 12930 §7.5.1',
      GB_LOCATION_CLAUSE: 'GB 19402 §5.1.4',
      GB_SERV_DECEL_CLAUSE: 'GB 19402 §5.5.1',
      GB_REDUCED_CLAUSE: 'GB 19402 §5.5.2',
      GB_MAX_DECEL_CLAUSE: 'GB 19402 §5.5.3',
      GB_NO_SIMULTANEOUS_CLAUSE: 'GB 19402 §5.5.4',
      GB_RAIL_BRAKE_15_CLAUSE: 'GB 19402 §8.6.5'
    },
    EULER_NORM_FACTOR: 0.67,
    EULER_EMERG_FACTOR: 0.80,
    SLACK_TENSION_KN: 0.05,
    SF_CABLE: {
      EN_MIN: 4.20,
      GB_STRICT_MIN: 5.00,
      SPLICE_MAX: 20.0,
      SPLICE_CLAUSE: 'BS EN 12930 §7.5.2(d) / BS EN 12927 Table 5',
      MULTI_GROOVE_EN_CLAUSE: 'BS EN 12930 §7.5.2(h)',
      MULTI_GROOVE_GB_CLAUSE: 'GB 19402 §5.7.2'
    },
    SHEAVE_RATIO: { BULL_STD: 80, RET_STD: 80 },
    SPEED_MAX: { EN: 14.0, GB: 12.0 },
    ACCEL: {
      START_MIN: 0.15,
      START_GB_MAX: 0.50,
      SERV_EN_MIN: 0.40,
      SERV_GB_MIN: 0.50,
      EMERG_MAX: 2.00,
      EMERG_TSG_WARN: 1.50,
      GB_START_INERTIA_FACTOR: 1.20,
      GB_START_MIN_ACCEL: 0.15,
      GB_START_INERTIA_CLAUSE: 'GB 19402 §3.6.3',
      START_EN_MIN_CLAUSE: 'BS EN 12930 §7.2.2(a)',
      START_GB_MIN_CLAUSE: 'GB 19402 §5.1.1',
      START_GB_MAX_CLAUSE: 'GB 19402 §3.1.5',
      SERV_EN_MIN_CLAUSE: 'BS EN 12930 §7.2.2(b)(1)',
      SERV_GB_MIN_CLAUSE: 'GB 19402 §5.5.1',
      EMERG_GB_MAX_CLAUSE: 'GB 19402 §5.5.3',
      EMERG_EN_REF_CLAUSE: 'BS EN 12929-1 §10.2.4 (ref. EN 13223, not in project refs)',
      EMERG_TSG_CLAUSE: 'TSG S7005 Annex 2 §2.5(3) & §3.2.5(3)'
    },
    SLOPE_GRADE_PCT: {
      RIGID_BED_EN: 30,
      RIGID_BED_GB: 30,
      GB_BALLAST_MAX_V: 5.0,
      EN_RECOVERY_MAX_L: 500,
      GB_AUX_MIN_GRADE: 60,
      GB_AUX_MIN_H: 500,
      GB_AUX_MAX_L: 1000,
      GB_AUX_MIN_LINE_PAX: 100,
      MODEL_DOMAIN_MAX_PCT: 100,
      MODEL_DOMAIN_MAX_DEG: 45,
      EN_RIGID_CLAUSE: 'BS EN 13107 §11.6.1',
      GB_RIGID_CLAUSE: 'GB 19402 §7.5.3',
      EN_RECOVERY_CLAUSE: 'BS EN 12929-1 §10.1.1',
      GB_AUX_CLAUSE: 'GB 19402 §5.2.1',
      GB_DUAL_POWER_CLAUSE: 'GB 19402 §6.1.1'
    },
    TTRIP: {
      EN_MIN_KN: 5.0,
      EN_ALT_ROPE_FACTOR: 0.5,
      EN_CAR_SLOPE_FACTOR: 0.5,
      GB_TMAX_FACTOR: 0.5,
      GB_BRAKE_DECEL: 1.50,
      WARN_MARGIN: 1.1,
      EN_CLAUSE: 'EN 13796-1 §10.1(a)',
      GB_CLAUSE: 'GB 19402 §8.6.2 & §4.2.4'
    },
    WHEEL_FRICTION: {
      CLAUSE_EN: 'BS EN 12930:2015 §7.2.3',
      CLAUSE_GB: 'GB 19402-2012 §3.6.5',
      DEFAULT_TYPE: 'steel',
      TYPES: {
        steel: { straight: 0.010, bend: 0.020, gbStraight: 0.010 },
        pneumatic: { straight: 0.015, bend: 0.025, gbStraight: 0.010 }
      }
    },
    SHEAVE_BEARING: {
      CLAUSE_EN: 'BS EN 12930:2015 §7.1.2(d) & §7.2.3',
      CLAUSE_GB: 'GB 19402-2012 §3.6.5 & §4.2.3',
      DEFAULT_TYPE: 'roller',
      TYPES: {
        roller: { coeff: 0.003 },
        journal: { coeff: 0.010 }
      }
    },
    ROLLER_FRICTION: {
      CLAUSE_EN: 'BS EN 12930:2015 §7.2.3',
      CLAUSE_GB: 'GB 19402-2012 §3.6.5',
      PLASTIC_LINED_MIN: 0.020,
      RUBBER_LINED_STD: 0.030,
      STEEL_ON_STEEL_EN: 0.010
    },
    ROTARY_INERTIA: {
      CLAUSE_EN: 'BS EN 12930:2015 §9.4',
      CLAUSE_GB: 'GB 19402-2012 §5.3.2'
    },
    ABT_LOOP: { startFrac: 0.36, endFrac: 0.64 },
    T0_OPT: { MIN_KN: 5, MAX_KN: 300, STEP_KN: 1, TRIP_MARGIN: 1.15, EULER_MARGIN: 0.90 },
    CAP_MAX: 150,
    GEOM_DEFAULTS: { TRACK_GAUGE_M: 1.435, WIND_HEIGHT_M: 1.60, ROOF_AREA_M2: 10.0 },
    SLIDER_MAX: { L: 3000, H: 2000, CAP: 150, V: 16 },
    ANGLE_BOUNDS: { MIN_DEG: 0.01, MAX_DEG: 89.99, STEP_DEG: 0.01 },
    SENTINELS: { SLACK_MU_ERF: 9.99, ZERO_TENSION_SF: 99 }
  };

  // Explicit physical unit registry for all user-configurable inputs (pure model, frozen)
  const INPUT_UNITS = Object.freeze({
    L: 'm',
    H: 'm',
    v: 'm/s',
    cap: 'pax',
    emptyMass: 'kg',
    paxMass: 'kg/pax',
    trackGauge: 'm',
    ropeLoop: '',
    ropeCore: '',
    d: 'mm',
    mbl: 'kN',
    q: 'kg/m',
    Dbull: 'mm',
    Dret: 'mm',
    T0: 'kN',
    wrap: 'deg',
    mu: '',
    Nmotor: 'RPM',
    eta: '',
    Ks: '',
    Sb: '',
    aStart: 'm/s²',
    abServ: 'm/s²',
    abEmerg: 'm/s²',
    Jrot: 'kg·m²',
    jrotAccountedElsewhere: '',
    wheelType: '',
    fr: '',
    froller: '',
    sheaveBearing: '',
    windQ: 'kN/m²',
    windArea: 'm²',
    windHeight: 'm',
    stationWindShelter: '',
    iceEnabled: '',
    snowEnabled: '',
    roofArea: 'm²',
    stdMode: '',
    loadMode: '',
    paxUp: 'pax',
    paxDown: 'pax'
  });

  // Five canonical input groups in fixed reporting order with stable codes I-01..I-41
  const INPUT_GROUPS = Object.freeze([
    Object.freeze({
      key: 'geometry_fleet',
      inputs: Object.freeze([
        Object.freeze({ key: 'L', code: 'I-01', symbol: 'L' }),
        Object.freeze({ key: 'H', code: 'I-02', symbol: 'H' }),
        Object.freeze({ key: 'v', code: 'I-03', symbol: 'v' }),
        Object.freeze({ key: 'cap', code: 'I-04', symbol: 'n' }),
        Object.freeze({ key: 'emptyMass', code: 'I-05', symbol: 'm_empty' }),
        Object.freeze({ key: 'paxMass', code: 'I-06', symbol: 'm_p' }),
        Object.freeze({ key: 'trackGauge', code: 'I-07', symbol: 'b_g' })
      ])
    }),
    Object.freeze({
      key: 'rope_sheaves',
      inputs: Object.freeze([
        Object.freeze({ key: 'ropeLoop', code: 'I-08', symbol: 'loop' }),
        Object.freeze({ key: 'ropeCore', code: 'I-09', symbol: 'core' }),
        Object.freeze({ key: 'd', code: 'I-10', symbol: 'd' }),
        Object.freeze({ key: 'mbl', code: 'I-11', symbol: 'MBL' }),
        Object.freeze({ key: 'q', code: 'I-12', symbol: 'q' }),
        Object.freeze({ key: 'Dbull', code: 'I-13', symbol: 'D_bull' }),
        Object.freeze({ key: 'Dret', code: 'I-14', symbol: 'D_ret' }),
        Object.freeze({ key: 'T0', code: 'I-15', symbol: 'T_0' }),
        Object.freeze({ key: 'wrap', code: 'I-16', symbol: 'α_wrap' }),
        Object.freeze({ key: 'mu', code: 'I-17', symbol: 'μ' })
      ])
    }),
    Object.freeze({
      key: 'drive_brakes',
      inputs: Object.freeze([
        Object.freeze({ key: 'Nmotor', code: 'I-18', symbol: 'N_mot' }),
        Object.freeze({ key: 'eta', code: 'I-19', symbol: 'η' }),
        Object.freeze({ key: 'Ks', code: 'I-20', symbol: 'K_s' }),
        Object.freeze({ key: 'Sb', code: 'I-21', symbol: 'S_b' }),
        Object.freeze({ key: 'aStart', code: 'I-22', symbol: 'a_start' }),
        Object.freeze({ key: 'abServ', code: 'I-23', symbol: 'a_b,serv' }),
        Object.freeze({ key: 'abEmerg', code: 'I-24', symbol: 'a_b,emg' }),
        Object.freeze({ key: 'Jrot', code: 'I-25', symbol: 'J_rot' }),
        Object.freeze({ key: 'jrotAccountedElsewhere', code: 'I-26', symbol: 'J_rot=0' })
      ])
    }),
    Object.freeze({
      key: 'resistances_env',
      inputs: Object.freeze([
        Object.freeze({ key: 'wheelType', code: 'I-27', symbol: 'wheel' }),
        Object.freeze({ key: 'fr', code: 'I-28', symbol: 'f_r' }),
        Object.freeze({ key: 'froller', code: 'I-29', symbol: 'f_rol' }),
        Object.freeze({ key: 'sheaveBearing', code: 'I-30', symbol: 'bearing' }),
        Object.freeze({ key: 'windQ', code: 'I-31', symbol: 'q_w' }),
        Object.freeze({ key: 'windArea', code: 'I-32', symbol: 'A_ref' }),
        Object.freeze({ key: 'windHeight', code: 'I-33', symbol: 'h_w' }),
        Object.freeze({ key: 'stationWindShelter', code: 'I-34', symbol: 'shelter' }),
        Object.freeze({ key: 'iceEnabled', code: 'I-35', symbol: 'ice' }),
        Object.freeze({ key: 'snowEnabled', code: 'I-36', symbol: 'snow' }),
        Object.freeze({ key: 'roofArea', code: 'I-37', symbol: 'A_roof' })
      ])
    }),
    Object.freeze({
      key: 'criteria_scenario',
      inputs: Object.freeze([
        Object.freeze({ key: 'stdMode', code: 'I-38', symbol: 'std' }),
        Object.freeze({ key: 'loadMode', code: 'I-39', symbol: 'mode' }),
        Object.freeze({ key: 'paxUp', code: 'I-40', symbol: 'n_1' }),
        Object.freeze({ key: 'paxDown', code: 'I-41', symbol: 'n_2' })
      ])
    })
  ]);

  const INPUT_META_BY_KEY = Object.freeze((() => {
    const map = {};
    INPUT_GROUPS.forEach(grp => {
      grp.inputs.forEach(item => {
        map[item.key] = Object.freeze({
          key: item.key,
          code: item.code,
          symbol: item.symbol,
          groupKey: grp.key,
          unit: INPUT_UNITS[item.key] !== undefined ? INPUT_UNITS[item.key] : ''
        });
      });
    });
    return map;
  })());

  // Explicit check -> basis input mapping authored directly from computeFunicular & evaluateChecksModel (D4)
  // Conditional entries specify an explicit `when` predicate token evaluated on `s`.
  // `primary: true` marks the 2-5 key/direct inputs shown upfront in Table 4-1; remaining active inputs expand via `+N`.
  const CHECK_BASIS_INPUTS = Object.freeze({
    'CHK-01': Object.freeze([
      Object.freeze({ key: 'Dbull', primary: true }),
      Object.freeze({ key: 'd', primary: true })
    ]),
    'CHK-02': Object.freeze([
      Object.freeze({ key: 'ropeLoop', primary: true }),
      Object.freeze({ key: 'Dret', when: 'closedLoop', primary: true }),
      Object.freeze({ key: 'd', when: 'closedLoop', primary: true })
    ]),
    'CHK-03': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'mbl', primary: true }),
      Object.freeze({ key: 'd', primary: true }),
      Object.freeze({ key: 'ropeCore', primary: true }),
      Object.freeze({ key: 'ropeLoop', primary: true }),
      Object.freeze({ key: 'T0', when: 'closedLoop', primary: true }),
      Object.freeze({ key: 'q' }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' }),
      Object.freeze({ key: 'v' }),
      Object.freeze({ key: 'cap' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'aStart' }),
      Object.freeze({ key: 'abEmerg' }),
      Object.freeze({ key: 'wheelType' }),
      Object.freeze({ key: 'fr' }),
      Object.freeze({ key: 'froller' }),
      Object.freeze({ key: 'sheaveBearing', when: 'closedLoop' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-04': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'mu', primary: true }),
      Object.freeze({ key: 'wrap', primary: true }),
      Object.freeze({ key: 'T0', when: 'closedLoop', primary: true }),
      Object.freeze({ key: 'fr', primary: true }),
      Object.freeze({ key: 'froller', primary: true }),
      Object.freeze({ key: 'ropeLoop' }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' }),
      Object.freeze({ key: 'v' }),
      Object.freeze({ key: 'cap' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'q' }),
      Object.freeze({ key: 'aStart' }),
      Object.freeze({ key: 'abServ' }),
      Object.freeze({ key: 'wheelType' }),
      Object.freeze({ key: 'sheaveBearing', when: 'closedLoop' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'd', when: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-05': Object.freeze([
      Object.freeze({ key: 'mu', primary: true }),
      Object.freeze({ key: 'wrap', primary: true }),
      Object.freeze({ key: 'abEmerg', primary: true }),
      Object.freeze({ key: 'T0', when: 'closedLoop', primary: true }),
      Object.freeze({ key: 'ropeLoop' }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' }),
      Object.freeze({ key: 'cap' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'q' }),
      Object.freeze({ key: 'fr' }),
      Object.freeze({ key: 'froller' }),
      Object.freeze({ key: 'sheaveBearing', when: 'closedLoop' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'd', when: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-06': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'ropeLoop', primary: true }),
      Object.freeze({ key: 'T0', when: 'closedLoop', primary: true }),
      Object.freeze({ key: 'L', primary: true }),
      Object.freeze({ key: 'H', primary: true }),
      Object.freeze({ key: 'q', primary: true }),
      Object.freeze({ key: 'v' }),
      Object.freeze({ key: 'cap' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'aStart' }),
      Object.freeze({ key: 'abServ' }),
      Object.freeze({ key: 'abEmerg' }),
      Object.freeze({ key: 'wheelType' }),
      Object.freeze({ key: 'fr' }),
      Object.freeze({ key: 'froller' }),
      Object.freeze({ key: 'sheaveBearing', when: 'closedLoop' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'd', when: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-07': Object.freeze([
      Object.freeze({ key: 'v', primary: true }),
      Object.freeze({ key: 'stdMode' })
    ]),
    'CHK-08': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'aStart', primary: true }),
      Object.freeze({ key: 'abServ', primary: true }),
      Object.freeze({ key: 'abEmerg', primary: true }),
      Object.freeze({ key: 'cap', primary: true }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' }),
      Object.freeze({ key: 'v' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'q' }),
      Object.freeze({ key: 'ropeLoop' }),
      Object.freeze({ key: 'Dbull' }),
      Object.freeze({ key: 'Jrot' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'd', when: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-09': Object.freeze([
      Object.freeze({ key: 'L', primary: true }),
      Object.freeze({ key: 'H', primary: true }),
      Object.freeze({ key: 'v', primary: true }),
      Object.freeze({ key: 'cap', primary: true }),
      Object.freeze({ key: 'stdMode' })
    ]),
    'CHK-10': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'v', primary: true }),
      Object.freeze({ key: 'eta', primary: true }),
      Object.freeze({ key: 'Ks', primary: true }),
      Object.freeze({ key: 'Jrot', primary: true }),
      Object.freeze({ key: 'aStart', primary: true }),
      Object.freeze({ key: 'ropeLoop' }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' }),
      Object.freeze({ key: 'cap' }),
      Object.freeze({ key: 'emptyMass' }),
      Object.freeze({ key: 'paxMass' }),
      Object.freeze({ key: 'q' }),
      Object.freeze({ key: 'Dbull' }),
      Object.freeze({ key: 'T0', when: 'closedLoop' }),
      Object.freeze({ key: 'jrotAccountedElsewhere', when: 'jrotZero' }),
      Object.freeze({ key: 'abServ' }),
      Object.freeze({ key: 'wheelType' }),
      Object.freeze({ key: 'fr' }),
      Object.freeze({ key: 'froller' }),
      Object.freeze({ key: 'sheaveBearing', when: 'closedLoop' }),
      Object.freeze({ key: 'iceEnabled' }),
      Object.freeze({ key: 'd', when: 'iceEnabled' }),
      Object.freeze({ key: 'snowEnabled' }),
      Object.freeze({ key: 'roofArea', when: 'snowEnabled' })
    ]),
    'CHK-11': Object.freeze([
      Object.freeze({ key: 'stdMode' }),
      Object.freeze({ key: 'emptyMass', primary: true }),
      Object.freeze({ key: 'trackGauge', primary: true }),
      Object.freeze({ key: 'windQ', primary: true }),
      Object.freeze({ key: 'windArea', primary: true }),
      Object.freeze({ key: 'windHeight', primary: true }),
      Object.freeze({ key: 'L' }),
      Object.freeze({ key: 'H' })
    ]),
    'CHK-12': Object.freeze([
      Object.freeze({ key: 'stationWindShelter', primary: true }),
      Object.freeze({ key: 'stdMode', when: 'unsheltered' }),
      Object.freeze({ key: 'emptyMass', when: 'unsheltered', primary: true }),
      Object.freeze({ key: 'trackGauge', when: 'unsheltered', primary: true }),
      Object.freeze({ key: 'windArea', when: 'unsheltered', primary: true }),
      Object.freeze({ key: 'windHeight', when: 'unsheltered', primary: true }),
      Object.freeze({ key: 'L', when: 'unsheltered' }),
      Object.freeze({ key: 'H', when: 'unsheltered' })
    ])
  });

  function isBasisConditionActive(when, s) {
    if (!when) return true;
    const st = s || {};
    switch (when) {
      case 'closedLoop': return st.ropeLoop !== 'open';
      case 'unsheltered': return st.stationWindShelter !== 'sheltered';
      case 'iceEnabled': return !!st.iceEnabled;
      case 'snowEnabled': return !!st.snowEnabled;
      case 'enGb': return st.stdMode === 'EN_GB';
      case 'jrotZero': return Number.isFinite(st.Jrot) && st.Jrot <= 1e-12;
      default: return true;
    }
  }

  function getActiveBasisInputsForCheck(checkId, s) {
    const entries = CHECK_BASIS_INPUTS[checkId] || [];
    const out = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (isBasisConditionActive(e.when, s)) {
        const meta = INPUT_META_BY_KEY[e.key];
        out.push({
          key: e.key,
          code: meta ? meta.code : e.key,
          symbol: meta ? meta.symbol : e.key,
          primary: !!e.primary
        });
      }
    }
    return out;
  }

  // Explicit physical unit registry for computeFunicular outputs
  const RESULT_UNITS = Object.freeze({
    alphaDeg: 'deg', gradePct: '%', horizL: 'm', DbullM: 'm',
    mFull: 'kg', mEmpty: 'kg', mEmptyWithSnow: 'kg', mUp: 'kg', mDown: 'kg',
    mLinActive: 'kg', mLinWorst: 'kg', mEqRot: 'kg', mEffActive: 'kg', mSnow: 'kg',
    Fw: 'N', FwKn: 'kN', FwBase: 'N', FwBaseKn: 'kN', wSnowN: 'N', wSnowKn: 'kN',
    wIceNm: 'N/m', qBase: 'kg/m', qIceKgM: 'kg/m',
    Mrest: 'N·m', MrestKnm: 'kN·m', Mot: 'N·m', MotKnm: 'kN·m',
    FwOosEn: 'N', FwOosEnKn: 'kN', MotOosEn: 'N·m', MotOosEnKnm: 'kN·m',
    FwOosGb: 'N', FwOosGbKn: 'kN', MotOosGb: 'N·m', MotOosGbKnm: 'kN·m',
    FwOosGov: 'N', FwOosGovKn: 'kN', MotOosGov: 'N·m', MotOosGovKnm: 'kN·m',
    FuStart: 'kN', FuNom: 'kN', Tmax: 'kN', TmaxStat: 'kN', Tmin: 'kN', TminNorm: 'kN', TminEmerg: 'kN', TminCar: 'kN', TmaxCar: 'kN',
    Ttrip: 'kN', TtripEN: 'kN', TtripENAltCar: 'kN', TtripGB: 'kN', aStartInertial: 'm/s²',
    Pmech: 'kW', PshaftNom: 'kW', Pmotor: 'kW', Prms: 'kW', Ppeak: 'kW', reqIEC: 'kW', motorIEC: 'kW',
    Nbull: 'RPM', NbullNominal: 'RPM', motorTorqueNom: 'N·m', motorTorqueShaft: 'N·m', motorTorquePeak: 'N·m', motorTorqueStart: 'N·m', motorTorqueIecRated: 'N·m',
    MstatBull: 'N·m', MstatBullKnm: 'kN·m', MdynServ: 'N·m', MdynServKnm: 'kN·m', MdynEmerg: 'N·m', MdynEmergKnm: 'kN·m',
    TbrakeServBull: 'N·m', TbrakeServBullKnm: 'kN·m', TbrakeEmergBull: 'N·m', TbrakeEmergBullKnm: 'kN·m',
    TbrakeHoldCapBull: 'N·m', TbrakeHoldCapBullKnm: 'kN·m',
    TbrakeServCapBull: 'N·m', TbrakeServCapBullKnm: 'kN·m', TbrakeEmergCapBull: 'N·m', TbrakeEmergCapBullKnm: 'kN·m',
    TbrakeServHigh: 'N·m', TbrakeServHighNm: 'N·m', TbrakeServHighNoLoss: 'N·m',
    TbrakeEmergHigh: 'N·m', TbrakeEmergHighNm: 'N·m', TbrakeEmergHighNoLoss: 'N·m',
    stopDistServ: 'm', stopDistEmerg: 'm', stopTimeServ: 's', stopTimeEmerg: 's', tripTime: 's'
  });

  // Verified standard constants directly from original project standards (Single Source of Truth)
  const ENV_STD = {
    WIND_Q_MIN: 0.25,          // BS EN 12930 §6.5.4(a), BS EN 13796-1 §6.2.3(a), GB 19402 §3.6.6.1 [kN/m²]
    WIND_Q_OOS_EN: 1.20,       // BS EN 13796-1 §6.2.3(a) & BS EN 12930 §6.5.4(b) out-of-service wind pressure [kN/m²]
    WIND_Q_OOS_GB: 0.80,       // GB 19402-2012 §3.6.6.1 out-of-service basic wind pressure [kN/m²]
    WIND_AREA_MIN: 0.5,        // Strictly positive lateral wind reference area [m²]
    WIND_CF_EN: 1.2,           // BS EN 13796-1 §6.2.3(b)(1)(i) sharp-edged cabin
    WIND_CF_GB: 1.3,           // GB 19402-2012 §3.6.6.2 Table 2 rectangular car
    OT_SF_MIN: 2.0,            // BS EN 13796-1 §9.1 & GB 19402-2012 §8.2.5 Table 7 (in operation)
    OT_SF_OOS_MIN: 1.4,        // BS EN 13796-1 §9.1 & GB 19402-2012 §8.2.5 Table 7 (out of service, unsheltered)
    STATION_SHELTER_DEFAULT: 'unsheltered', // Conservative default when undeclared (enforces out-of-service check)
    OOS_EN_CLAUSE: 'BS EN 13796-1 §6.2.3(a) & §9.1',
    OOS_GB_CLAUSE: 'GB 19402 §3.6.6.1, Table 2 & §8.2.5 Table 7',
    ICE_D_LOW: 10,             // BS EN 12930 §6.5.5.3 lower nominal rope diameter [mm]
    ICE_D_HIGH: 100,           // BS EN 12930 §6.5.5.3 upper nominal rope diameter [mm]
    ICE_W_LOW: 11.1,           // BS EN 12930 §6.5.5.3 ice load at d <= 10 mm [N/m]
    ICE_W_HIGH: 57.8,          // BS EN 12930 §6.5.5.3 ice load at d >= 100 mm [N/m]
    ICE_LOAD_CLAUSE: 'EN 12930 §6.5.5.3',
    ICE_COMBO_CLAUSE: 'EN 12930 §7.2.4(a)',
    COMBO_1: { id: 'C1', windFactor: 1.00, iceFactor: 0.40, clause: 'EN 12930 §7.2.4(a)(1)' },
    COMBO_2: { id: 'C2', windFactor: 0.80, iceFactor: 1.00, clause: 'EN 12930 §7.2.4(a)(2)' },
    SNOW_DEPTH_M: 0.5,         // GB 19402-2012 §3.6.8.3 accumulated roof snow depth [m]
    SNOW_UNIT_WT_KN_M3: 0.4,   // GB 19402-2012 §3.6.8.3 roof snow unit weight [kN/m³]
    SNOW_PRESSURE_KN_M2: 0.20  // 0.5 m * 0.4 kN/m³ = 0.20 kN/m² = 200 N/m²
  };
  ENV_STD.WIND_CLAUSE_FULL = `EN 12930 §6.5.4 / EN 13107 §7.3.3.7 / EN 13796-1 §6.2.3 (c_f=${ENV_STD.WIND_CF_EN.toFixed(1)}) | GB 19402 Table 2 (c_f=${ENV_STD.WIND_CF_GB.toFixed(1)})`;

  function computeRopeIceLoad(dMm) {
    let wIceNm;
    if (dMm <= ENV_STD.ICE_D_LOW) wIceNm = ENV_STD.ICE_W_LOW;
    else if (dMm >= ENV_STD.ICE_D_HIGH) wIceNm = ENV_STD.ICE_W_HIGH;
    else {
      wIceNm = ENV_STD.ICE_W_LOW
        + ((dMm - ENV_STD.ICE_D_LOW) / (ENV_STD.ICE_D_HIGH - ENV_STD.ICE_D_LOW))
        * (ENV_STD.ICE_W_HIGH - ENV_STD.ICE_W_LOW);
    }
    return { wIceNm, qIceKgM: wIceNm / G };
  }

  // Wire-rope reference catalog & calculation constants (Class 6×36, Grade R_r = 1960 MPa)
  // Formulas: F_min = K * d^2 * R_r / 1000 [kN] (BS EN 12385-2 §3.10.10, BS EN 12385-4 Annex A.1)
  //           q     = W * d^2 / 100           [kg/m] (BS EN 12385-2 §3.10.7)
  // PROVENANCE & VERIFICATION STATUS (F-07):
  //   FC   : Provisional reference values (K1 = 0.340, W1 = 0.360). Project references contain only an 11-page
  //          preview of EN 12385-8:2002 (stopping at Table 3, 6×19-FC); Table 4 (6×36-FC) & Annex C are NOT present
  //          in project references. Numeric values are NOT verified against full EN 12385-8 and require confirmation
  //          from the full standard text or manufacturer rope certificate.
  //   IWRC : Reference general-lifting values from BS EN 12385-4:2002 Table 9 & Annex A/B (K2 = 0.356, W2 = 0.409;
  //          note d = 30 mm is NOT a Table 9 row and is formula-derived). Per BS EN 12927:2019 §7.1 Table 3, funicular
  //          haulage ropes are governed by EN 12385-8 (not EN 12385-4); IWRC catalog values are general-lifting
  //          reference only and require a cableway manufacturer certificate and end-fixing compliance verification.
  const ROPE_STD = {
    CLASS_LABEL: '6×36',
    GRADE_RR: 1960,
    D_MIN: 8,
    D_MAX: 60,
    CLAUSES: {
      EN_TABLE3: 'BS EN 12927:2019 §7.1 Table 3',
      EN_TABLE4_ENDFIX: 'BS EN 12927:2019 §7.4 Table 4',
      EN_12385_8_S55: 'EN 12385-8:2002 §5.5',
      EN_12385_4_T9: 'BS EN 12385-4:2002 Table 9',
      GB_CORE_MANDATE: 'GB 19402-2012 §4.1.2'
    },
    ALLOWED_END_FIXINGS_HAUL: Object.freeze(['filled_socket', 'clamp_socket', 'drum', 'wedge_socket']),
    FC: {
      core: 'FC',
      K: 0.340,
      W: 0.360,
      verifiedWithFullStandard: false,
      verificationStatus: 'unverified_preview_only',
      sourceDocStatus: 'EN 12385-8:2002 Table 4 & Annex C absent from project refs (11-page preview stops at Table 3)',
      badgeRef: '6×36-FC · Provisional Ref (EN 12385-8 T4 unverified)',
      dropdownTagTable: 'Prov. Ref',
      dropdownTagFormula: 'Prov. Formula',
      tableRef: 'Provisional 6×36-FC Ref (EN 12385-8 Table 4 absent from refs — verify w/ cert)',
      formulaRef: 'Provisional 6×36-FC Formula (K₁=0.340, W₁=0.360, R_r=1960 — EN 12385-8 Annex C absent; verify w/ cert)'
    },
    IWRC: {
      core: 'IWRC',
      K: 0.356,
      W: 0.409,
      verifiedWithFullStandard: false,
      verificationStatus: 'general_lifting_ref_only',
      sourceDocStatus: 'BS EN 12385-4:2002 Table 9 & Annex A/B general-lifting reference only (NOT EN 12385-8 haulage rope)',
      badgeRef: '6×36-IWRC · EN 12385-4 Lifting Ref (Not EN 12385-8)',
      dropdownTagTable: 'EN 12385-4 T9 Ref',
      dropdownTagFormula: 'EN 12385-4 Formula (Not T9)',
      tableRef: 'BS EN 12385-4:2002 Table 9 Lifting Ref (6×36-IWRC — NOT EN 12385-8 certified; verify w/ cert)',
      formulaRef: 'BS EN 12385-4:2002 Annex A/B Lifting Formula (K₂=0.356, W₂=0.409, R_r=1960 — NOT EN 12385-8 certified)'
    }
  };

  // Single-source atomic standard reference registry (defined after DESIGN_STD, ENV_STD & ROPE_STD; deeply frozen, zero prose)
  function freezeDeep(obj) {
    if (!obj || typeof obj !== 'object' || Object.isFrozen(obj)) return obj;
    Object.freeze(obj);
    Object.keys(obj).forEach(k => freezeDeep(obj[k]));
    return obj;
  }

  const STANDARD_REFS = freezeDeep({
    EN12927_T3: {
      id: 'EN12927_T3',
      std: 'BS EN 12927',
      clause: 'Table 3',
      edition: 'BS EN 12927:2019',
      clauseDisplay: '7.1 / Table 3',
      pageRef: 'p. 17–18 (PDF p. 19–20)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12927_T4: {
      id: 'EN12927_T4',
      std: 'BS EN 12927',
      clause: 'Table 4',
      edition: 'BS EN 12927:2019',
      clauseDisplay: '7.4 / Table 4',
      pageRef: 'p. 19 (PDF p. 21)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12927_T5: {
      id: 'EN12927_T5',
      std: 'BS EN 12927',
      clause: 'Table 5',
      edition: 'BS EN 12927:2019',
      clauseDisplay: '8.2 / Table 5',
      pageRef: 'p. 19–20 (PDF p. 21–22)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_t', op: '>=', value: DESIGN_STD.SF_CABLE.EN_MIN, unit: null, labelKey: 'limSfDynamicMin' },
        { symbol: 'S_t,stat', op: '<=', value: DESIGN_STD.SF_CABLE.SPLICE_MAX, unit: null, labelKey: 'limSfSpliceCap', loopModes: ['closed'] }
      ]
    },
    EN12927_T6: {
      id: 'EN12927_T6',
      std: 'BS EN 12927',
      clause: 'Table 6',
      edition: 'BS EN 12927:2019',
      clauseDisplay: '8.3 / Table 6',
      pageRef: 'p. 21 (PDF p. 23)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'D_bull/d', op: '>=', value: DESIGN_STD.SHEAVE_RATIO.BULL_STD, unit: null, labelKey: 'limBullSheave', checkIds: ['CHK-01'] },
        { symbol: 'D_ret/d', op: '>=', value: DESIGN_STD.SHEAVE_RATIO.RET_STD, unit: null, labelKey: 'limRetSheave', checkIds: ['CHK-02'] }
      ]
    },
    EN12385_8_5_5: {
      id: 'EN12385_8_5_5',
      std: 'EN 12385-8',
      clause: '§5.5',
      edition: 'EN 12385-8:2002 (SIST Preview 11p)',
      clauseDisplay: '5.5',
      pageRef: 'p. 7 (PDF p. 9)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12929_1_9_2_1: {
      id: 'EN12929_1_9_2_1',
      std: 'BS EN 12929-1',
      clause: '§9.2.1',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '9.2.1',
      pageRef: 'p. 31 (PDF p. 33)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'v', op: '<=', value: DESIGN_STD.SPEED_MAX.EN, unit: 'm/s', labelKey: 'limMaxSpeedEn' }
      ]
    },
    EN12929_1_10_1_1: {
      id: 'EN12929_1_10_1_1',
      std: 'BS EN 12929-1',
      clause: '§10.1.1',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '10.1.1',
      pageRef: 'p. 34 (PDF p. 36)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'L', op: '>', value: DESIGN_STD.SLOPE_GRADE_PCT.EN_RECOVERY_MAX_L, unit: 'm', labelKey: 'limRecoveryDriveL' }
      ]
    },
    EN12930_7_2_2: {
      id: 'EN12930_7_2_2',
      std: 'BS EN 12930',
      clause: '§7.2.2(a),(b)(1)',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.2.2',
      pageRef: 'p. 14 (PDF p. 16)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_start', op: '>=', value: DESIGN_STD.ACCEL.START_MIN, unit: 'm/s²', labelKey: 'limStartAccelMin' },
        { symbol: 'a_b,serv', op: '>=', value: DESIGN_STD.ACCEL.SERV_EN_MIN, unit: 'm/s²', labelKey: 'limServBrakeMinEn' }
      ]
    },
    EN12930_7_2_3: {
      id: 'EN12930_7_2_3',
      std: 'BS EN 12930',
      clause: '§7.2.3',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.2.3',
      pageRef: 'p. 14–15 (PDF p. 16–17)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'f_r', op: '>=', value: DESIGN_STD.WHEEL_FRICTION.TYPES.steel.straight, unit: null, labelKey: 'limFrSteelStraight', wheelTypes: ['steel'] },
        { symbol: 'f_r,bend', op: '>=', value: DESIGN_STD.WHEEL_FRICTION.TYPES.steel.bend, unit: null, labelKey: 'limFrSteelBend', wheelTypes: ['steel'] },
        { symbol: 'f_r', op: '>=', value: DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.straight, unit: null, labelKey: 'limFrPneumStraight', wheelTypes: ['pneumatic'] },
        { symbol: 'f_r,bend', op: '>=', value: DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.bend, unit: null, labelKey: 'limFrPneumBend', wheelTypes: ['pneumatic'] },
        { symbol: 'f_rol', op: '>=', value: DESIGN_STD.ROLLER_FRICTION.PLASTIC_LINED_MIN, unit: null, labelKey: 'limRollerPlastic' },
        { symbol: 'f_rol', op: '=', value: DESIGN_STD.ROLLER_FRICTION.RUBBER_LINED_STD, unit: null, labelKey: 'limRollerRubber' },
        { symbol: 'f_sheave', op: '=', value: DESIGN_STD.SHEAVE_BEARING.TYPES.roller.coeff, unit: null, labelKey: 'limBearRoller' },
        { symbol: 'f_sheave', op: '=', value: DESIGN_STD.SHEAVE_BEARING.TYPES.journal.coeff, unit: null, labelKey: 'limBearJournal' }
      ]
    },
    EN12930_7_5_2_A: {
      id: 'EN12930_7_5_2_A',
      std: 'BS EN 12930',
      clause: '§7.5.2(a)',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.5.2(a)',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_t', op: '>=', value: DESIGN_STD.SF_CABLE.EN_MIN, unit: null, labelKey: 'limSfDynamicMin' }
      ]
    },
    EN12930_7_5_2_AD: {
      id: 'EN12930_7_5_2_AD',
      std: 'BS EN 12930',
      clause: '§7.5.2(a),(d)',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.5.2(a),(d)',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_t', op: '>=', value: DESIGN_STD.SF_CABLE.EN_MIN, unit: null, labelKey: 'limSfDynamicMin' },
        { symbol: 'S_t,stat', op: '<=', value: DESIGN_STD.SF_CABLE.SPLICE_MAX, unit: null, labelKey: 'limSfSpliceCap' }
      ]
    },
    EN12930_7_5_2_E: {
      id: 'EN12930_7_5_2_E',
      std: 'BS EN 12930',
      clause: '§7.5.2(e)',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.5.2(e)',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_8_1: {
      id: 'EN12930_8_1',
      std: 'BS EN 12930',
      clause: '§8.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '8.1',
      pageRef: 'p. 22 (PDF p. 24)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_8_2_1: {
      id: 'EN12930_8_2_1',
      std: 'BS EN 12930',
      clause: '§8.2.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '8.2.1',
      pageRef: 'p. 23 (PDF p. 25)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'μ_zul/μ', op: '=', value: DESIGN_STD.EULER_NORM_FACTOR, unit: null, labelKey: 'limEulerNorm', checkIds: ['CHK-04'] },
        { symbol: 'μ_zul/μ', op: '=', value: DESIGN_STD.EULER_EMERG_FACTOR, unit: null, labelKey: 'limEulerEmerg', checkIds: ['CHK-05'] }
      ]
    },
    EN12930_9_1: {
      id: 'EN12930_9_1',
      std: 'BS EN 12930',
      clause: '§9.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '9.1',
      pageRef: 'p. 23 (PDF p. 25)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_9_4: {
      id: 'EN12930_9_4',
      std: 'BS EN 12930',
      clause: '§9.4',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '9.4',
      pageRef: 'p. 24 (PDF p. 26)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13107_11_6_1: {
      id: 'EN13107_11_6_1',
      std: 'BS EN 13107',
      clause: '§11.6.1',
      edition: 'BS EN 13107:2015',
      clauseDisplay: '11.6.1',
      pageRef: 'p. 48 (PDF p. 50)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'g_%', op: '>', value: DESIGN_STD.SLOPE_GRADE_PCT.RIGID_BED_EN, unit: '%', labelKey: 'limRigidBedGrade' }
      ]
    },
    EN13796_1_6_2_3_A: {
      id: 'EN13796_1_6_2_3_A',
      std: 'BS EN 13796-1',
      clause: '§6.2.3(a)',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '6.2.3',
      pageRef: 'p. 15–16 (PDF p. 17–18)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'q_w', op: '>=', value: ENV_STD.WIND_Q_MIN, unit: 'kN/m²', labelKey: 'limWindOpMin', checkIds: ['CHK-11'] },
        { symbol: 'q_w,oos', op: '=', value: ENV_STD.WIND_Q_OOS_EN, unit: 'kN/m²', labelKey: 'limWindOosEn', checkIds: ['CHK-12'] }
      ]
    },
    EN13796_1_9_1: {
      id: 'EN13796_1_9_1',
      std: 'BS EN 13796-1',
      clause: '§9.1',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '9.1',
      pageRef: 'p. 50 (PDF p. 52)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_ot', op: '>=', value: ENV_STD.OT_SF_MIN, unit: null, labelKey: 'limOtInService', checkIds: ['CHK-11'] },
        { symbol: 'S_ot,oos', op: '>=', value: ENV_STD.OT_SF_OOS_MIN, unit: null, labelKey: 'limOtOutOfService', checkIds: ['CHK-12'] }
      ]
    },
    EN13796_1_10_1_A: {
      id: 'EN13796_1_10_1_A',
      std: 'BS EN 13796-1',
      clause: '§10.1(a)',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '10.1',
      pageRef: 'p. 51 (PDF p. 53)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'T_trip,min', op: '>=', value: DESIGN_STD.TTRIP.EN_MIN_KN, unit: 'kN', labelKey: 'limTtripFloor' }
      ]
    },
    GB19402_3_1_5: {
      id: 'GB19402_3_1_5',
      std: 'GB 19402',
      clause: '§3.1.5',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.1.5',
      pageRef: 'PDF p. 6',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_norm', op: '<=', value: DESIGN_STD.ACCEL.START_GB_MAX, unit: 'm/s²', labelKey: 'limStartAccelMaxGb' }
      ]
    },
    GB19402_3_4_1: {
      id: 'GB19402_3_4_1',
      std: 'GB 19402',
      clause: '§3.4.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.4.1',
      pageRef: 'PDF p. 8',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'v', op: '<=', value: DESIGN_STD.SPEED_MAX.GB, unit: 'm/s', labelKey: 'limMaxSpeedGb' }
      ]
    },
    GB19402_3_6_3: {
      id: 'GB19402_3_6_3',
      std: 'GB 19402',
      clause: '§3.6.3',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.3',
      pageRef: 'PDF p. 9',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'k_start', op: '=', value: DESIGN_STD.ACCEL.GB_START_INERTIA_FACTOR, unit: null, labelKey: 'limGbStartFactor' },
        { symbol: 'a_start,min', op: '>=', value: DESIGN_STD.ACCEL.GB_START_MIN_ACCEL, unit: 'm/s²', labelKey: 'limGbStartMinAccel' }
      ]
    },
    GB19402_3_6_4_1: {
      id: 'GB19402_3_6_4_1',
      std: 'GB 19402',
      clause: '§3.6.4.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.4.1 / Table 1',
      pageRef: 'PDF p. 9–10',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'μ_zul/μ', op: '=', value: DESIGN_STD.EULER_NORM_FACTOR, displayValue: '2/3', unit: null, labelKey: 'limEulerNorm', checkIds: ['CHK-04'] },
        { symbol: 'μ_zul/μ', op: '=', value: DESIGN_STD.EULER_EMERG_FACTOR, unit: null, labelKey: 'limEulerEmerg', checkIds: ['CHK-05'] }
      ]
    },
    GB19402_3_6_5: {
      id: 'GB19402_3_6_5',
      std: 'GB 19402',
      clause: '§3.6.5',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.5',
      pageRef: 'PDF p. 10',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'f_r', op: '=', value: DESIGN_STD.WHEEL_FRICTION.TYPES.steel.gbStraight, unit: null, labelKey: 'limFrGbCar' },
        { symbol: 'f_rol', op: '=', value: DESIGN_STD.ROLLER_FRICTION.PLASTIC_LINED_MIN, unit: null, labelKey: 'limRollerPlastic' },
        { symbol: 'f_rol', op: '=', value: DESIGN_STD.ROLLER_FRICTION.RUBBER_LINED_STD, unit: null, labelKey: 'limRollerRubber' },
        { symbol: 'f_sheave', op: '=', value: DESIGN_STD.SHEAVE_BEARING.TYPES.roller.coeff, unit: null, labelKey: 'limBearRoller' },
        { symbol: 'f_sheave', op: '=', value: DESIGN_STD.SHEAVE_BEARING.TYPES.journal.coeff, unit: null, labelKey: 'limBearJournal' }
      ]
    },
    GB19402_3_6_6_1: {
      id: 'GB19402_3_6_6_1',
      std: 'GB 19402',
      clause: '§3.6.6.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.6.1',
      pageRef: 'PDF p. 10',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'q_w', op: '=', value: ENV_STD.WIND_Q_MIN, unit: 'kN/m²', labelKey: 'limWindOpMin', checkIds: ['CHK-11'] },
        { symbol: 'q_w,oos', op: '=', value: ENV_STD.WIND_Q_OOS_GB, unit: 'kN/m²', labelKey: 'limWindOosGb', checkIds: ['CHK-12'] }
      ]
    },
    GB19402_T2: {
      id: 'GB19402_T2',
      std: 'GB 19402',
      clause: 'Table 2',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.6.2 / Table 2',
      pageRef: 'PDF p. 11',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'c_f', op: '=', value: ENV_STD.WIND_CF_GB, unit: null, labelKey: 'limWindCfGb' }
      ]
    },
    GB19402_4_1_2: {
      id: 'GB19402_4_1_2',
      std: 'GB 19402',
      clause: '§4.1.2',
      edition: 'GB 19402-2012',
      clauseDisplay: '4.1.2',
      pageRef: 'PDF p. 13',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_4_2_1: {
      id: 'GB19402_4_2_1',
      std: 'GB 19402',
      clause: '§4.2.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '4.2.1',
      pageRef: 'PDF p. 13',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_t', op: '>', value: DESIGN_STD.SF_CABLE.GB_STRICT_MIN, unit: null, labelKey: 'limSfGbMin' }
      ]
    },
    GB19402_4_2_4: {
      id: 'GB19402_4_2_4',
      std: 'GB 19402',
      clause: '§4.2.4',
      edition: 'GB 19402-2012',
      clauseDisplay: '4.2.4',
      pageRef: 'PDF p. 14',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_b', op: '=', value: DESIGN_STD.TTRIP.GB_BRAKE_DECEL, unit: 'm/s²', labelKey: 'limGbRailBrakeDecel' }
      ]
    },
    GB19402_4_2_5_1: {
      id: 'GB19402_4_2_5_1',
      std: 'GB 19402',
      clause: '§4.2.5.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '4.2.5.1 / Table 3',
      pageRef: 'PDF p. 14',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'D_bull/d', op: '>=', value: DESIGN_STD.SHEAVE_RATIO.BULL_STD, unit: null, labelKey: 'limBullSheave', checkIds: ['CHK-01'] },
        { symbol: 'D_ret/d', op: '>=', value: DESIGN_STD.SHEAVE_RATIO.RET_STD, unit: null, labelKey: 'limRetSheave', checkIds: ['CHK-02'] }
      ]
    },
    GB19402_5_1_1: {
      id: 'GB19402_5_1_1',
      std: 'GB 19402',
      clause: '§5.1.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.1.1',
      pageRef: 'PDF p. 21',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_start', op: '>=', value: DESIGN_STD.ACCEL.START_MIN, unit: 'm/s²', labelKey: 'limStartAccelMin' }
      ]
    },
    GB19402_5_2_1: {
      id: 'GB19402_5_2_1',
      std: 'GB 19402',
      clause: '§5.2.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.2.1',
      pageRef: 'PDF p. 22–23',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'g_%', op: '>=', value: DESIGN_STD.SLOPE_GRADE_PCT.GB_AUX_MIN_GRADE, unit: '%', labelKey: 'limGbAuxGrade' },
        { symbol: 'H', op: '>=', value: DESIGN_STD.SLOPE_GRADE_PCT.GB_AUX_MIN_H, unit: 'm', labelKey: 'limGbAuxH' },
        { symbol: 'L', op: '>', value: DESIGN_STD.SLOPE_GRADE_PCT.GB_AUX_MAX_L, unit: 'm', labelKey: 'limGbAuxL' },
        { symbol: '2n', op: '>=', value: DESIGN_STD.SLOPE_GRADE_PCT.GB_AUX_MIN_LINE_PAX, unit: 'pax', labelKey: 'limGbAuxPax' }
      ]
    },
    GB19402_5_3_2: {
      id: 'GB19402_5_3_2',
      std: 'GB 19402',
      clause: '§5.3.2',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.3.2',
      pageRef: 'PDF p. 24',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_3_4: {
      id: 'GB19402_5_3_4',
      std: 'GB 19402',
      clause: '§5.3.4',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.3.4',
      pageRef: 'PDF p. 24',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_5_1: {
      id: 'GB19402_5_5_1',
      std: 'GB 19402',
      clause: '§5.5.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.1',
      pageRef: 'PDF p. 25',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_b', op: '>=', value: DESIGN_STD.ACCEL.SERV_GB_MIN, unit: 'm/s²', labelKey: 'limServBrakeMinGb' }
      ]
    },
    GB19402_5_5_2: {
      id: 'GB19402_5_5_2',
      std: 'GB 19402',
      clause: '§5.5.2',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.2',
      pageRef: 'PDF p. 25',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'ΔF_b', op: '=', value: DESIGN_STD.BRAKE.GB_FORCE_REDUCTION, displayValue: '15%', unit: null, labelKey: 'limGbBrakeReduction' }
      ]
    },
    GB19402_5_5_3: {
      id: 'GB19402_5_5_3',
      std: 'GB 19402',
      clause: '§5.5.3',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.3',
      pageRef: 'PDF p. 25',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_b', op: '<=', value: DESIGN_STD.ACCEL.EMERG_MAX, unit: 'm/s²', labelKey: 'limEmergBrakeMax' }
      ]
    },
    GB19402_5_5_1_TO_5_5_3: {
      id: 'GB19402_5_5_1_TO_5_5_3',
      std: 'GB 19402',
      clause: '§5.5.1–5.5.3',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.1–5.5.3',
      pageRef: 'PDF p. 25',
      kind: 'range',
      memberRefIds: ['GB19402_5_5_1', 'GB19402_5_5_2', 'GB19402_5_5_3'],
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_7_5_3: {
      id: 'GB19402_7_5_3',
      std: 'GB 19402',
      clause: '§7.5.3',
      edition: 'GB 19402-2012',
      clauseDisplay: '7.5.3',
      pageRef: 'PDF p. 47',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'g_%', op: '>', value: DESIGN_STD.SLOPE_GRADE_PCT.RIGID_BED_GB, unit: '%', labelKey: 'limRigidBedGrade' },
        { symbol: 'v', op: '<', value: DESIGN_STD.SLOPE_GRADE_PCT.GB_BALLAST_MAX_V, unit: 'm/s', labelKey: 'limBallastMaxV' }
      ]
    },
    GB19402_8_2_5_T7: {
      id: 'GB19402_8_2_5_T7',
      std: 'GB 19402',
      clause: '§8.2.5 Table 7',
      edition: 'GB 19402-2012',
      clauseDisplay: '8.2.5 / Table 7',
      pageRef: 'PDF p. 51',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'S_ot', op: '>=', value: ENV_STD.OT_SF_MIN, unit: null, labelKey: 'limOtInService', checkIds: ['CHK-11'] },
        { symbol: 'S_ot,oos', op: '>=', value: ENV_STD.OT_SF_OOS_MIN, unit: null, labelKey: 'limOtOutOfService', checkIds: ['CHK-12'] }
      ]
    },
    GB19402_8_6_2: {
      id: 'GB19402_8_6_2',
      std: 'GB 19402',
      clause: '§8.6.2',
      edition: 'GB 19402-2012',
      clauseDisplay: '8.6.2',
      pageRef: 'PDF p. 56',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'T_trip,min', op: '>=', value: DESIGN_STD.TTRIP.EN_MIN_KN, unit: 'kN', labelKey: 'limTtripFloor' },
        { symbol: 'T_trip/T_max', op: '=', value: DESIGN_STD.TTRIP.GB_TMAX_FACTOR, unit: null, labelKey: 'limTtripGbFactor' }
      ]
    },
    TSG_S7005_2_5: {
      id: 'TSG_S7005_2_5',
      std: 'TSG S7005',
      clause: '§2.5',
      edition: 'TSG S7005-2005',
      clauseDisplay: 'Annex 2, Part II, §2.5 (No-load test)',
      pageRef: 'p. 7 (PDF p. 9)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_b,emg', op: '<=', value: DESIGN_STD.ACCEL.EMERG_TSG_WARN, unit: 'm/s²', labelKey: 'limTsgBrakeWarn' }
      ]
    },
    TSG_S7005_3_2_5: {
      id: 'TSG_S7005_3_2_5',
      std: 'TSG S7005',
      clause: '§3.2.5',
      edition: 'TSG S7005-2005',
      clauseDisplay: 'Annex 2, Part II, §3.2.5 (Loaded downhill)',
      pageRef: 'p. 7 (PDF p. 9)',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'a_b,emg', op: '<=', value: DESIGN_STD.ACCEL.EMERG_TSG_WARN, unit: 'm/s²', labelKey: 'limTsgBrakeWarn' },
        { symbol: 'a_b,mean', op: '>=', value: DESIGN_STD.ACCEL.SERV_GB_MIN, unit: 'm/s²', labelKey: 'limTsgBrakeMin' }
      ]
    },
    IEC_60034_1: {
      id: 'IEC_60034_1',
      std: 'IEC 60034-1',
      clause: '',
      edition: 'IEC 60034-1',
      clauseDisplay: 'IEC 60034-1',
      pageRef: '',
      kind: 'clause',
      catalogScope: 'check',
      inProjectRefs: false,
      summaryStatus: 'outsideProjectRefs',
      limits: []
    },
    EN12385_4_T9: {
      id: 'EN12385_4_T9',
      std: 'BS EN 12385-4',
      clause: 'Table 9 & Annex A',
      edition: 'BS EN 12385-4:2002',
      clauseDisplay: 'Table 9 & Annex A',
      pageRef: 'p. 13 & 22 (PDF p. 15 & 24)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12929_1_5_2: {
      id: 'EN12929_1_5_2',
      std: 'BS EN 12929-1',
      clause: '§5.2',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '5.2 (5.2.1–5.2.4)',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12929_1_5_2_3: {
      id: 'EN12929_1_5_2_3',
      std: 'BS EN 12929-1',
      clause: '§5.2.3',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '5.2.3',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12929_1_10_2_1: {
      id: 'EN12929_1_10_2_1',
      std: 'BS EN 12929-1',
      clause: '§10.2.1',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '10.2.1',
      pageRef: 'p. 35–36 (PDF p. 37–38)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12929_1_10_2_4: {
      id: 'EN12929_1_10_2_4',
      std: 'BS EN 12929-1',
      clause: '§10.2.4',
      edition: 'BS EN 12929-1:2015',
      clauseDisplay: '10.2.4',
      pageRef: 'p. 36 (PDF p. 38)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_6_3: {
      id: 'EN12930_6_3',
      std: 'BS EN 12930',
      clause: '§6.3',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '6.3',
      pageRef: 'p. 10 (PDF p. 12)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_6_5_4: {
      id: 'EN12930_6_5_4',
      std: 'BS EN 12930',
      clause: '§6.5.4',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '6.5.4',
      pageRef: 'p. 10–11 (PDF p. 12–13)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: [
        { symbol: 'q', op: '>=', value: ENV_STD.WIND_Q_MIN, unit: 'kN/m²', labelKey: 'limWindOpMin' },
        { symbol: 'q_oos', op: '>=', value: ENV_STD.WIND_Q_OOS_EN, unit: 'kN/m²', labelKey: 'limWindOosEn' }
      ]
    },
    EN12930_6_5_5_2: {
      id: 'EN12930_6_5_5_2',
      std: 'BS EN 12930',
      clause: '§6.5.5.2',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '6.5.5.2',
      pageRef: 'p. 11 (PDF p. 13)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_6_5_5_3: {
      id: 'EN12930_6_5_5_3',
      std: 'BS EN 12930',
      clause: '§6.5.5.3',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '6.5.5.3',
      pageRef: 'p. 11–12 (PDF p. 13–14)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_7_1_2: {
      id: 'EN12930_7_1_2',
      std: 'BS EN 12930',
      clause: '§7.1.2',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.1.2',
      pageRef: 'p. 12 (PDF p. 14)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_7_2_1: {
      id: 'EN12930_7_2_1',
      std: 'BS EN 12930',
      clause: '§7.2.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.2.1',
      pageRef: 'p. 13–14 (PDF p. 15–16)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_7_2_4: {
      id: 'EN12930_7_2_4',
      std: 'BS EN 12930',
      clause: '§7.2.4',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.2.4',
      pageRef: 'p. 15 (PDF p. 17)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_7_5_1: {
      id: 'EN12930_7_5_1',
      std: 'BS EN 12930',
      clause: '§7.5.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.5.1',
      pageRef: 'p. 17 (PDF p. 19)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_7_5_2_H: {
      id: 'EN12930_7_5_2_H',
      std: 'BS EN 12930',
      clause: '§7.5.2(h)',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '7.5.2(h)',
      pageRef: 'p. 18 (PDF p. 20)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12930_9_2_1: {
      id: 'EN12930_9_2_1',
      std: 'BS EN 12930',
      clause: '§9.2.1',
      edition: 'BS EN 12930:2015',
      clauseDisplay: '9.2 (9.2.1–9.2.2)',
      pageRef: 'p. 24 (PDF p. 26)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13107_7_3_3_7: {
      id: 'EN13107_7_3_3_7',
      std: 'BS EN 13107',
      clause: '§7.3.3.7',
      edition: 'BS EN 13107:2015',
      clauseDisplay: '7.3.3.7',
      pageRef: 'p. 21 (PDF p. 23)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13107_7_3_3_8: {
      id: 'EN13107_7_3_3_8',
      std: 'BS EN 13107',
      clause: '§7.3.3.8',
      edition: 'BS EN 13107:2015',
      clauseDisplay: '7.3.3.8',
      pageRef: 'p. 21–22 (PDF p. 23–24)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13796_1_6_2_16: {
      id: 'EN13796_1_6_2_16',
      std: 'BS EN 13796-1',
      clause: '§6.2.16',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '6.2.16',
      pageRef: 'p. 18 (PDF p. 20)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13796_1_6_2_19: {
      id: 'EN13796_1_6_2_19',
      std: 'BS EN 13796-1',
      clause: '§6.2.19',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '6.2.19',
      pageRef: 'p. 19 (PDF p. 21)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN13796_1_9_3: {
      id: 'EN13796_1_9_3',
      std: 'BS EN 13796-1',
      clause: '§9.3',
      edition: 'BS EN 13796-1:2017',
      clauseDisplay: '9.3',
      pageRef: 'p. 50–51 (PDF p. 52–53)',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_3_6_8_1: {
      id: 'GB19402_3_6_8_1',
      std: 'GB 19402',
      clause: '§3.6.8.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.8.1–3.6.8.2',
      pageRef: 'PDF p. 11',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_3_6_8_3: {
      id: 'GB19402_3_6_8_3',
      std: 'GB 19402',
      clause: '§3.6.8.3',
      edition: 'GB 19402-2012',
      clauseDisplay: '3.6.8.3',
      pageRef: 'PDF p. 11',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_1_4: {
      id: 'GB19402_5_1_4',
      std: 'GB 19402',
      clause: '§5.1.4',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.1.4',
      pageRef: 'PDF p. 22',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_5_4: {
      id: 'GB19402_5_5_4',
      std: 'GB 19402',
      clause: '§5.5.4',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.4',
      pageRef: 'PDF p. 25',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_5_8: {
      id: 'GB19402_5_5_8',
      std: 'GB 19402',
      clause: '§5.5.8',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.5.8',
      pageRef: 'PDF p. 26',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_7_2: {
      id: 'GB19402_5_7_2',
      std: 'GB 19402',
      clause: '§5.7.2',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.7.2',
      pageRef: 'PDF p. 27',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_5_11_1: {
      id: 'GB19402_5_11_1',
      std: 'GB 19402',
      clause: '§5.11.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '5.11.1',
      pageRef: 'PDF p. 29',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    GB19402_8_2_5_1: {
      id: 'GB19402_8_2_5_1',
      std: 'GB 19402',
      clause: '§8.2.5.1',
      edition: 'GB 19402-2012',
      clauseDisplay: '8.2.5.1',
      pageRef: 'PDF p. 52',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: true,
      summaryStatus: 'approved',
      limits: []
    },
    EN12385_8_T4: {
      id: 'EN12385_8_T4',
      std: 'EN 12385-8',
      clause: 'Table 4',
      edition: 'EN 12385-8:2002',
      clauseDisplay: 'Table 4 (beyond 11p preview)',
      pageRef: '',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: false,
      summaryStatus: 'outsideProjectRefs',
      limits: []
    },
    EN13223: {
      id: 'EN13223',
      std: 'EN 13223',
      clause: '',
      edition: 'EN 13223',
      clauseDisplay: 'EN 13223',
      pageRef: '',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: false,
      summaryStatus: 'outsideProjectRefs',
      limits: []
    },
    EN13243: {
      id: 'EN13243',
      std: 'EN 13243',
      clause: '',
      edition: 'EN 13243',
      clauseDisplay: 'EN 13243',
      pageRef: '',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: false,
      summaryStatus: 'outsideProjectRefs',
      limits: []
    },
    EN1908: {
      id: 'EN1908',
      std: 'EN 1908',
      clause: '',
      edition: 'EN 1908',
      clauseDisplay: 'EN 1908',
      pageRef: '',
      kind: 'clause',
      catalogScope: 'ui',
      inProjectRefs: false,
      summaryStatus: 'outsideProjectRefs',
      limits: []
    }
  });

  function composeClauseFromParts(parts) {
    return (parts || []).map(p => p.text).join('');
  }

  function extractRefIdsFromParts(parts) {
    const out = [];
    const seen = new Set();
    for (let i = 0; i < (parts || []).length; i++) {
      const id = parts[i] && parts[i].refId;
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
    return out;
  }

  function resolveCheckClauseParts(checkId, strict, opts) {
    const o = opts || {};
    switch (checkId) {
      case 'CHK-01':
      case 'CHK-02':
        return [
          { text: 'BS EN 12927 Table 6', refId: 'EN12927_T6' },
          { text: ' / ' },
          { text: 'GB 19402 4.2.5.1', refId: 'GB19402_4_2_5_1' }
        ];
      case 'CHK-03':
        if (o.core === 'IWRC') {
          if (strict) {
            return o.isSplicedRope
              ? [
                  { text: 'GB 19402 §4.1.2', refId: 'GB19402_4_1_2' },
                  { text: ', ' },
                  { text: '§4.2.1', refId: 'GB19402_4_2_1' },
                  { text: ' & ' },
                  { text: '§3.6.3', refId: 'GB19402_3_6_3' },
                  { text: ' / ' },
                  { text: 'BS EN 12927 Table 3', refId: 'EN12927_T3' },
                  { text: ' & ' },
                  { text: 'Table 5', refId: 'EN12927_T5' },
                  { text: ' / ' },
                  { text: 'EN 12385-8 §5.5', refId: 'EN12385_8_5_5' }
                ]
              : [
                  { text: 'GB 19402 §4.1.2', refId: 'GB19402_4_1_2' },
                  { text: ', ' },
                  { text: '§4.2.1', refId: 'GB19402_4_2_1' },
                  { text: ' & ' },
                  { text: '§3.6.3', refId: 'GB19402_3_6_3' },
                  { text: ' / ' },
                  { text: 'BS EN 12927 Table 3', refId: 'EN12927_T3' },
                  { text: ' & ' },
                  { text: 'Table 5', refId: 'EN12927_T5' }
                ];
          }
          return o.isSplicedRope
            ? [
                { text: 'BS EN 12927 Table 3', refId: 'EN12927_T3' },
                { text: ' & ' },
                { text: 'Table 5', refId: 'EN12927_T5' },
                { text: ' / ' },
                { text: 'EN 12385-8 §5.5', refId: 'EN12385_8_5_5' },
                { text: ' / ' },
                { text: 'BS EN 12930 §7.5.2(a),(d)', refId: 'EN12930_7_5_2_AD' }
              ]
            : [
                { text: 'BS EN 12927 Table 3', refId: 'EN12927_T3' },
                { text: ', ' },
                { text: 'Table 4', refId: 'EN12927_T4' },
                { text: ' & ' },
                { text: 'Table 5', refId: 'EN12927_T5' },
                { text: ' / ' },
                { text: 'BS EN 12930 §7.5.2(a)', refId: 'EN12930_7_5_2_A' }
              ];
        }
        if (o.isSplicedRope) {
          return strict
            ? [
                { text: 'BS EN 12927 Table 5', refId: 'EN12927_T5' },
                { text: ' / ' },
                { text: 'BS EN 12930 §7.5.2(a),(d)', refId: 'EN12930_7_5_2_AD' },
                { text: ' / ' },
                { text: 'GB 19402 §4.2.1', refId: 'GB19402_4_2_1' },
                { text: ' & ' },
                { text: '§3.6.3', refId: 'GB19402_3_6_3' }
              ]
            : [
                { text: 'BS EN 12927 Table 5', refId: 'EN12927_T5' },
                { text: ' / ' },
                { text: 'BS EN 12930 §7.5.2(a),(d)', refId: 'EN12930_7_5_2_AD' },
                { text: ' / ' },
                { text: 'GB 4.2.1', refId: 'GB19402_4_2_1' }
              ];
        }
        return strict
          ? [
              { text: 'BS EN 12927 Table 5', refId: 'EN12927_T5' },
              { text: ' / ' },
              { text: 'BS EN 12930 §7.5.2(a)', refId: 'EN12930_7_5_2_A' },
              { text: ' / ' },
              { text: 'GB 19402 §4.2.1', refId: 'GB19402_4_2_1' },
              { text: ' & ' },
              { text: '§3.6.3', refId: 'GB19402_3_6_3' }
            ]
          : [
              { text: 'BS EN 12927 Table 5', refId: 'EN12927_T5' },
              { text: ' / ' },
              { text: 'BS EN 12930 §7.5.2(a)', refId: 'EN12930_7_5_2_A' },
              { text: ' / ' },
              { text: 'GB 4.2.1', refId: 'GB19402_4_2_1' }
            ];
      case 'CHK-04':
        if (o.frictionFailed) {
          return strict
            ? [
                { text: 'BS EN 12930 §7.2.3', refId: 'EN12930_7_2_3' },
                { text: ', ' },
                { text: '§8.1', refId: 'EN12930_8_1' },
                { text: ' & ' },
                { text: '§8.2.1', refId: 'EN12930_8_2_1' },
                { text: ' / ' },
                { text: 'GB 19402 §3.6.5', refId: 'GB19402_3_6_5' },
                { text: ', ' },
                { text: '§5.3.4', refId: 'GB19402_5_3_4' },
                { text: ' & ' },
                { text: '§3.6.3', refId: 'GB19402_3_6_3' }
              ]
            : [
                { text: 'BS EN 12930 §7.2.3', refId: 'EN12930_7_2_3' },
                { text: ', ' },
                { text: '§8.1', refId: 'EN12930_8_1' },
                { text: ' & ' },
                { text: '§8.2.1', refId: 'EN12930_8_2_1' },
                { text: ' / ' },
                { text: 'GB 19402 §3.6.5', refId: 'GB19402_3_6_5' },
                { text: ' & ' },
                { text: '§5.3.4', refId: 'GB19402_5_3_4' }
              ];
        }
        return strict
          ? [
              { text: 'BS EN 12930 8.1', refId: 'EN12930_8_1' },
              { text: ' & ' },
              { text: '8.2.1', refId: 'EN12930_8_2_1' },
              { text: ' / ' },
              { text: 'GB 19402 5.3.4', refId: 'GB19402_5_3_4' },
              { text: ' & ' },
              { text: '3.6.3', refId: 'GB19402_3_6_3' }
            ]
          : [
              { text: 'BS EN 12930 8.1', refId: 'EN12930_8_1' },
              { text: ' & ' },
              { text: '8.2.1', refId: 'EN12930_8_2_1' },
              { text: ' / ' },
              { text: 'GB 19402 5.3.4', refId: 'GB19402_5_3_4' }
            ];
      case 'CHK-05':
        return [
          { text: 'BS EN 12930 8.2.1', refId: 'EN12930_8_2_1' },
          { text: ' / ' },
          { text: 'GB 19402 3.6.4.1', refId: 'GB19402_3_6_4_1' }
        ];
      case 'CHK-06':
        return strict
          ? [
              { text: 'GB 19402 §8.6.2', refId: 'GB19402_8_6_2' },
              { text: ' & ' },
              { text: '§4.2.4', refId: 'GB19402_4_2_4' },
              { text: ' / ' },
              { text: 'BS EN 13796-1 §10.1(a)', refId: 'EN13796_1_10_1_A' }
            ]
          : [
              { text: 'BS EN 13796-1 §10.1(a)', refId: 'EN13796_1_10_1_A' },
              { text: ' / ' },
              { text: 'BS EN 12930 §7.5.2(e)', refId: 'EN12930_7_5_2_E' }
            ];
      case 'CHK-07':
        return [
          { text: 'BS EN 12929-1 9.2.1', refId: 'EN12929_1_9_2_1' },
          { text: ' / ' },
          { text: 'GB 19402 3.4.1', refId: 'GB19402_3_4_1' }
        ];
      case 'CHK-08':
        return strict
          ? [
              { text: 'GB 19402 §3.1.5', refId: 'GB19402_3_1_5' },
              { text: ', ' },
              { text: '§5.1.1', refId: 'GB19402_5_1_1' },
              { text: ', ' },
              { text: '§5.5.1–5.5.3', refId: 'GB19402_5_5_1_TO_5_5_3' },
              { text: ' / ' },
              { text: 'TSG S7005 §2.5', refId: 'TSG_S7005_2_5' },
              { text: ' & ' },
              { text: '§3.2.5', refId: 'TSG_S7005_3_2_5' }
            ]
          : [
              { text: 'BS EN 12930 §7.2.2(a),(b)(1)', refId: 'EN12930_7_2_2' },
              { text: ' [min] / ' },
              { text: 'GB 19402 §5.5.3', refId: 'GB19402_5_5_3' },
              { text: ' [≤ 2.00 cap]' }
            ];
      case 'CHK-09':
        return strict
          ? [
              { text: 'BS EN 13107 §11.6.1', refId: 'EN13107_11_6_1' },
              { text: ' / ' },
              { text: 'BS EN 12929-1 §10.1.1', refId: 'EN12929_1_10_1_1' },
              { text: ' / ' },
              { text: 'GB 19402 §7.5.3', refId: 'GB19402_7_5_3' },
              { text: ' & ' },
              { text: '§5.2.1', refId: 'GB19402_5_2_1' }
            ]
          : [
              { text: 'BS EN 13107 §11.6.1', refId: 'EN13107_11_6_1' },
              { text: ' / ' },
              { text: 'BS EN 12929-1 §10.1.1', refId: 'EN12929_1_10_1_1' }
            ];
      case 'CHK-10':
        if (o.jrotIsZero) {
          return strict
            ? [
                { text: 'IEC 60034-1', refId: 'IEC_60034_1' },
                { text: ' / ' },
                { text: 'BS EN 12930 §9.1', refId: 'EN12930_9_1' },
                { text: ' & ' },
                { text: '§9.4', refId: 'EN12930_9_4' },
                { text: ' / ' },
                { text: 'GB 19402 §5.3.2', refId: 'GB19402_5_3_2' }
              ]
            : [
                { text: 'IEC 60034-1', refId: 'IEC_60034_1' },
                { text: ' / ' },
                { text: 'BS EN 12930 §9.1', refId: 'EN12930_9_1' },
                { text: ' & ' },
                { text: '§9.4', refId: 'EN12930_9_4' }
              ];
        }
        return [
          { text: 'IEC 60034-1', refId: 'IEC_60034_1' },
          { text: ' / ' },
          { text: 'BS EN 12930 9.1', refId: 'EN12930_9_1' }
        ];
      case 'CHK-11':
        return [
          { text: 'BS EN 13796-1 §9.1', refId: 'EN13796_1_9_1' },
          { text: ' / ' },
          { text: 'GB 19402 §8.2.5 Table 7', refId: 'GB19402_8_2_5_T7' }
        ];
      case 'CHK-12':
        return strict
          ? [
              { text: 'BS EN 13796-1 §6.2.3(a)', refId: 'EN13796_1_6_2_3_A' },
              { text: ' & ' },
              { text: '§9.1', refId: 'EN13796_1_9_1' },
              { text: ' / ' },
              { text: 'GB 19402 §3.6.6.1', refId: 'GB19402_3_6_6_1' },
              { text: ', ' },
              { text: 'Table 2', refId: 'GB19402_T2' },
              { text: ' & ' },
              { text: '§8.2.5 Table 7', refId: 'GB19402_8_2_5_T7' }
            ]
          : [
              { text: 'BS EN 13796-1 §6.2.3(a)', refId: 'EN13796_1_6_2_3_A' },
              { text: ' & ' },
              { text: '§9.1', refId: 'EN13796_1_9_1' }
            ];
      default:
        return [];
    }
  }

  function resolveCheckRefIds(checkId, strict, opts) {
    return extractRefIdsFromParts(resolveCheckClauseParts(checkId, strict, opts));
  }

  function formatStdRefLabel(ref) {
    if (!ref) return '';
    return ref.clause ? `${ref.std} ${ref.clause}` : ref.std;
  }

  function resolveCheckStandardRefs(checkId, strict, opts) {
    return resolveCheckRefIds(checkId, strict, opts).map(refId => {
      const ref = STANDARD_REFS[refId];
      return {
        refId,
        std: ref.std,
        clause: formatStdRefLabel(ref)
      };
    });
  }

  function getApplicableRefLimits(refId, context) {
    const ref = STANDARD_REFS[refId];
    if (!ref || !Array.isArray(ref.limits) || ref.limits.length === 0) return [];
    const ctx = context || {};
    const ctxChecks = Array.isArray(ctx.checkIds) && ctx.checkIds.length > 0
      ? ctx.checkIds
      : (ctx.checkId ? [ctx.checkId] : null);
    return ref.limits.filter(lim => {
      if (lim.checkIds && ctxChecks) {
        if (!ctxChecks.some(cid => lim.checkIds.includes(cid))) return false;
      }
      if (lim.loopModes && ctx.loopMode) {
        if (!lim.loopModes.includes(ctx.loopMode)) return false;
      }
      if (lim.stdModes && ctx.stdMode) {
        if (!lim.stdModes.includes(ctx.stdMode)) return false;
      }
      if (lim.wheelTypes && ctx.wheelType) {
        if (!lim.wheelTypes.includes(ctx.wheelType)) return false;
      }
      return true;
    });
  }

  // Pure collector of active standard references in first-appearance order across displayed checks (including N/A rows).
  // When opts.expandRanges === true (print appendix), range entries expand into their memberRefIds with zero duplicate range row.
  function collectActiveStandardRefs(checks, opts) {
    const expandRanges = !!(opts && opts.expandRanges);
    const list = [];
    const byId = new Map();
    const recordUse = (refId, checkId) => {
      const ref = STANDARD_REFS[refId];
      if (!ref) return;
      if (expandRanges && ref.kind === 'range' && Array.isArray(ref.memberRefIds)) {
        for (let m = 0; m < ref.memberRefIds.length; m++) {
          recordUse(ref.memberRefIds[m], checkId);
        }
        return;
      }
      let entry = byId.get(refId);
      if (!entry) {
        entry = { refId, ref, usedBy: [] };
        byId.set(refId, entry);
        list.push(entry);
      }
      if (checkId && !entry.usedBy.includes(checkId)) {
        entry.usedBy.push(checkId);
      }
    };
    const arr = Array.isArray(checks) ? checks : [];
    for (let i = 0; i < arr.length; i++) {
      const chk = arr[i];
      if (!chk) continue;
      const ids = Array.isArray(chk.refIds)
        ? chk.refIds
        : (Array.isArray(chk.clauseParts) ? extractRefIdsFromParts(chk.clauseParts) : []);
      for (let j = 0; j < ids.length; j++) {
        recordUse(ids[j], chk.id);
      }
    }
    return list;
  }

  const ROPE_CATALOG = {
    FC: {
      14: { d: 14, mbl: 131, q: 0.71 },
      16: { d: 16, mbl: 171, q: 0.92 },
      18: { d: 18, mbl: 216, q: 1.17 },
      20: { d: 20, mbl: 267, q: 1.44 },
      22: { d: 22, mbl: 323, q: 1.74 },
      24: { d: 24, mbl: 384, q: 2.07 },
      26: { d: 26, mbl: 450, q: 2.43 },
      28: { d: 28, mbl: 522, q: 2.82 },
      30: { d: 30, mbl: 600, q: 3.24 },
      32: { d: 32, mbl: 682, q: 3.69 }
    },
    IWRC: {
      14: { d: 14, mbl: 137, q: 0.80, inStdTable: true },
      16: { d: 16, mbl: 179, q: 1.05, inStdTable: true },
      18: { d: 18, mbl: 226, q: 1.33, inStdTable: true },
      20: { d: 20, mbl: 279, q: 1.64, inStdTable: true },
      22: { d: 22, mbl: 338, q: 1.98, inStdTable: true },
      24: { d: 24, mbl: 402, q: 2.36, inStdTable: true },
      26: { d: 26, mbl: 472, q: 2.76, inStdTable: true },
      28: { d: 28, mbl: 547, q: 3.21, inStdTable: true },
      30: { d: 30, mbl: 628, q: 3.68, inStdTable: false },
      32: { d: 32, mbl: 715, q: 4.19, inStdTable: true }
    }
  };

  function computeStandardRopeProps(d, core) {
    const useCore = core === 'IWRC' ? 'IWRC' : 'FC';
    const spec = ROPE_STD[useCore];
    const dNum = Number(d);
    if (!Number.isFinite(dNum) || dNum < ROPE_STD.D_MIN || dNum > ROPE_STD.D_MAX) {
      return null;
    }
    const cat = ROPE_CATALOG[useCore];
    const key = Number.isInteger(dNum) ? String(dNum) : null;
    if (key && cat[key]) {
      const row = cat[key];
      const inStdTable = row.inStdTable !== false;
      return {
        d: row.d,
        mbl: row.mbl,
        q: row.q,
        core: useCore,
        source: inStdTable ? 'table' : 'formula',
        inStdTable,
        catalogKey: key,
        ref: inStdTable ? spec.tableRef : spec.formulaRef,
        badgeRef: spec.badgeRef,
        sourceDocStatus: spec.sourceDocStatus,
        verifiedWithFullStandard: spec.verifiedWithFullStandard,
        verificationStatus: spec.verificationStatus,
        requiresManufacturerCert: true,
        K: spec.K,
        W: spec.W,
        gradeRr: ROPE_STD.GRADE_RR
      };
    }
    const mbl = Math.round((spec.K * dNum * dNum * ROPE_STD.GRADE_RR) / 1000);
    const q = Math.round(((spec.W * dNum * dNum) / 100) * 100) / 100;
    return {
      d: dNum,
      mbl,
      q,
      core: useCore,
      source: 'formula',
      inStdTable: false,
      catalogKey: 'custom',
      ref: spec.formulaRef,
      badgeRef: spec.badgeRef,
      sourceDocStatus: spec.sourceDocStatus,
      verifiedWithFullStandard: spec.verifiedWithFullStandard,
      verificationStatus: spec.verificationStatus,
      requiresManufacturerCert: true,
      K: spec.K,
      W: spec.W,
      gradeRr: ROPE_STD.GRADE_RR
    };
  }

  function classifyRopeProps(d, mbl, q, core) {
    const useCore = core === 'IWRC' ? 'IWRC' : 'FC';
    const spec = ROPE_STD[useCore];
    const std = computeStandardRopeProps(d, useCore);
    if (std && Math.abs(Number(mbl) - std.mbl) < 1e-6 && Math.abs(Number(q) - std.q) < 1e-6) {
      return {
        source: std.source,
        inStdTable: std.inStdTable,
        catalogKey: std.catalogKey,
        core: useCore,
        ref: std.ref,
        badgeRef: spec.badgeRef,
        sourceDocStatus: spec.sourceDocStatus,
        verifiedWithFullStandard: std.verifiedWithFullStandard,
        verificationStatus: std.verificationStatus,
        requiresManufacturerCert: true,
        K: spec.K,
        W: spec.W,
        gradeRr: ROPE_STD.GRADE_RR
      };
    }
    return {
      source: 'custom',
      inStdTable: false,
      catalogKey: 'custom',
      core: useCore,
      ref: spec.tableRef,
      badgeRef: spec.badgeRef,
      sourceDocStatus: spec.sourceDocStatus,
      verifiedWithFullStandard: false,
      verificationStatus: 'user_custom_unverified',
      requiresManufacturerCert: true,
      K: spec.K,
      W: spec.W,
      gradeRr: ROPE_STD.GRADE_RR
    };
  }

  // Pure standard eligibility policy for wire-rope core (FC vs IWRC) across EN / EN_GB and Closed / Open Loop (F-07)
  function evaluateRopeCorePolicy(s, ropeClass) {
    const core = s.ropeCore === 'IWRC' ? 'IWRC' : 'FC';
    const isGbMode = s.stdMode === 'EN_GB';
    const isClosedLoop = s.ropeLoop === 'closed';
    const isSplicedRope = isClosedLoop;
    const cl = ROPE_STD.CLAUSES;
    const base = {
      core,
      isGbMode,
      isClosedLoop,
      isSplicedRope,
      source: ropeClass ? ropeClass.source : null,
      verificationStatus: ropeClass ? ropeClass.verificationStatus : null,
      verifiedWithFullStandard: false,
      endFixingClause: cl.EN_TABLE4_ENDFIX,
      allowedEndFixings: ROPE_STD.ALLOWED_END_FIXINGS_HAUL,
      endFixingEfficiencyApplied: false,
      requiresManufacturerCert: true
    };

    if (core === 'FC') {
      return Object.assign(base, {
        status: 'pass',
        permitted: true,
        conditional: false,
        steelCoreMblCounted: false,
        steelCoreMblAllowed: false,
        endFixingRequired: !isClosedLoop,
        requiresParallelLaidSteelCore: false,
        reducedMblRequiredIfSpliced: false,
        reasonCode: 'fc_compliant',
        clause: isGbMode ? `${cl.EN_TABLE3} / ${cl.GB_CORE_MANDATE}` : cl.EN_TABLE3,
        shortClause: isGbMode ? 'EN 12927 T3 / GB §4.1.2' : 'EN 12927 T3'
      });
    }

    // IWRC selected
    if (isGbMode) {
      return Object.assign(base, {
        status: 'fail',
        permitted: false,
        conditional: false,
        steelCoreMblCounted: true,
        steelCoreMblAllowed: false,
        endFixingRequired: false,
        requiresParallelLaidSteelCore: false,
        reducedMblRequiredIfSpliced: isSplicedRope,
        reasonCode: 'gb_requires_fc',
        clause: isSplicedRope
          ? `${cl.GB_CORE_MANDATE} / ${cl.EN_TABLE3} / ${cl.EN_12385_8_S55}`
          : cl.GB_CORE_MANDATE,
        shortClause: 'GB 19402 §4.1.2'
      });
    }

    if (isSplicedRope) {
      // EN Closed Loop (spliced): steel core wires are non-load-bearing per EN 12385-8 §5.5;
      // EN 12927 Table 3 permits counting steel-core breaking force ONLY for unspliced funicular haulage ropes.
      return Object.assign(base, {
        status: 'fail',
        permitted: false,
        conditional: false,
        steelCoreMblCounted: true,
        steelCoreMblAllowed: false,
        endFixingRequired: false,
        requiresParallelLaidSteelCore: false,
        reducedMblRequiredIfSpliced: true,
        reasonCode: 'en_spliced_iwrc_full_mbl_prohibited',
        clause: `${cl.EN_TABLE3} / ${cl.EN_12385_8_S55}`,
        shortClause: 'EN 12927 T3 / EN 12385-8 §5.5'
      });
    }

    // EN Open Loop (unspliced, end-fixed): conditionally permitted per EN 12927 Table 3 footnote
    // ONLY with parallel-laid steel core, compliant end fixing (Table 4), end-fixing efficiency applied, and cableway cert.
    return Object.assign(base, {
      status: 'warn',
      permitted: true,
      conditional: true,
      steelCoreMblCounted: true,
      steelCoreMblAllowed: true,
      endFixingRequired: true,
      requiresParallelLaidSteelCore: true,
      reducedMblRequiredIfSpliced: false,
      reasonCode: 'en_open_iwrc_conditional',
      clause: `${cl.EN_TABLE3} & ${cl.EN_TABLE4_ENDFIX}`,
      shortClause: 'EN 12927 T3 & T4'
    });
  }

  const PRESETS = {
    urban12: {
      L: 450, H: 120, cap: 12, emptyMass: 2800, v: 4.0, paxMass: 75, loadMode: 'asym', paxUp: 12, paxDown: 0,
      ropeCore: 'FC', ropeCatalog: '24', d: 24, mbl: 384, q: 2.07, ropeLoop: 'closed', Dbull: 2000, Dret: 1600,
      T0: 30, wrap: 180, mu: 0.22, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
      aStart: 0.25, abServ: 0.50, abEmerg: 1.00, wheelType: 'steel', fr: 0.010, froller: 0.025, sheaveBearing: 'roller',
      windArea: 10.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60, stationWindShelter: 'unsheltered',
      iceEnabled: false, snowEnabled: false, roofArea: 10.0, Jrot: 850, jrotAccountedElsewhere: false
    },
    mountain12: {
      L: 900, H: 360, cap: 12, emptyMass: 3200, v: 6.0, paxMass: 75, loadMode: 'asym', paxUp: 12, paxDown: 0,
      ropeCore: 'FC', ropeCatalog: '28', d: 28, mbl: 522, q: 2.82, ropeLoop: 'closed', Dbull: 2400, Dret: 2000,
      T0: 45, wrap: 270, mu: 0.25, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
      aStart: 0.25, abServ: 0.50, abEmerg: 1.00, wheelType: 'steel', fr: 0.010, froller: 0.025, sheaveBearing: 'roller',
      windArea: 12.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60, stationWindShelter: 'unsheltered',
      iceEnabled: false, snowEnabled: false, roofArea: 12.0, Jrot: 1350, jrotAccountedElsewhere: false
    },
    short10: {
      L: 250, H: 45, cap: 10, emptyMass: 2200, v: 3.0, paxMass: 75, loadMode: 'asym', paxUp: 10, paxDown: 0,
      ropeCore: 'FC', ropeCatalog: '18', d: 18, mbl: 216, q: 1.17, ropeLoop: 'closed', Dbull: 1500, Dret: 1200,
      T0: 20, wrap: 180, mu: 0.22, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
      aStart: 0.25, abServ: 0.50, abEmerg: 0.90, wheelType: 'steel', fr: 0.010, froller: 0.025, sheaveBearing: 'roller',
      windArea: 8.5, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60, stationWindShelter: 'unsheltered',
      iceEnabled: false, snowEnabled: false, roofArea: 8.5, Jrot: 450, jrotAccountedElsewhere: false
    },
    boundary: {
      L: 600, H: 180, cap: 12, emptyMass: 3000, v: 13.0, paxMass: 75, loadMode: 'asym', paxUp: 12, paxDown: 0,
      ropeCore: 'FC', ropeCatalog: '26', d: 26, mbl: 450, q: 2.43, ropeLoop: 'closed', Dbull: 1612, Dret: 1400,
      T0: 15, wrap: 180, mu: 0.20, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
      aStart: 0.25, abServ: 0.50, abEmerg: 1.20, wheelType: 'steel', fr: 0.010, froller: 0.025, sheaveBearing: 'roller',
      windArea: 10.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60, stationWindShelter: 'unsheltered',
      iceEnabled: false, snowEnabled: false, roofArea: 10.0, Jrot: 900, jrotAccountedElsewhere: false
    }
  };

  // Pure model physical input consistency evaluator (F-18 — ZERO DOM, ZERO language):
  // Checks service vs emergency deceleration ordering, EN 12930 §7.2.3 / GB 19402 §3.6.5 friction minima
  // for wheel rolling resistance (fr) and lined haul-rope rollers (froller), and zero rotary inertia (Jrot = 0)
  // per EN 12930 §9.4 / GB 19402 §5.3.2.
  function evaluatePhysicalConsistencyModel(s) {
    const strict = s.stdMode === 'EN_GB';
    const wheelType = s.wheelType === 'pneumatic' ? 'pneumatic' : DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE;
    const wheelSpec = DESIGN_STD.WHEEL_FRICTION.TYPES[wheelType];
    const frStdMin = wheelSpec.straight;
    const frollerStdMin = DESIGN_STD.ROLLER_FRICTION.PLASTIC_LINED_MIN;

    const frVal = Number(s.fr);
    const frollerVal = Number(s.froller);
    const jrotVal = Number(s.Jrot);
    const abServVal = Number(s.abServ);
    const abEmergVal = Number(s.abEmerg);

    const abOrderOk = Number.isFinite(abServVal) && Number.isFinite(abEmergVal) && (abServVal <= abEmergVal + 1e-12);
    const frIsZero = Number.isFinite(frVal) && frVal <= 1e-12;
    const frBelowStdMin = Number.isFinite(frVal) && frVal < frStdMin - 1e-12;
    const frollerIsZero = Number.isFinite(frollerVal) && frollerVal <= 1e-12;
    const frollerBelowStdMin = Number.isFinite(frollerVal) && frollerVal < frollerStdMin - 1e-12;
    const jrotIsZero = Number.isFinite(jrotVal) && jrotVal <= 1e-12;
    const jrotAccountedElsewhere = !!(s.jrotAccountedElsewhere && jrotIsZero);
    const jrotUnacknowledgedZero = jrotIsZero && !jrotAccountedElsewhere;

    return {
      abOrderOk,
      abServ: abServVal,
      abEmerg: abEmergVal,
      wheelType,
      fr: {
        val: frVal,
        stdMin: frStdMin,
        gbMin: wheelSpec.gbStraight,
        isZero: frIsZero,
        belowStdMin: frBelowStdMin,
        compliant: !frBelowStdMin,
        clause: strict
          ? `${DESIGN_STD.WHEEL_FRICTION.CLAUSE_EN} / ${DESIGN_STD.WHEEL_FRICTION.CLAUSE_GB}`
          : DESIGN_STD.WHEEL_FRICTION.CLAUSE_EN
      },
      froller: {
        val: frollerVal,
        stdMin: frollerStdMin,
        rubberStd: DESIGN_STD.ROLLER_FRICTION.RUBBER_LINED_STD,
        isZero: frollerIsZero,
        belowStdMin: frollerBelowStdMin,
        compliant: !frollerBelowStdMin,
        clause: strict
          ? `${DESIGN_STD.ROLLER_FRICTION.CLAUSE_EN} / ${DESIGN_STD.ROLLER_FRICTION.CLAUSE_GB}`
          : DESIGN_STD.ROLLER_FRICTION.CLAUSE_EN
      },
      jrot: {
        val: jrotVal,
        isZero: jrotIsZero,
        accountedElsewhere: jrotAccountedElsewhere,
        unacknowledgedZero: jrotUnacknowledgedZero,
        status: jrotUnacknowledgedZero ? 'warn' : 'pass',
        verdictKind: jrotUnacknowledgedZero ? 'modelLimitation' : (jrotAccountedElsewhere ? 'accountedElsewhere' : 'included'),
        clause: strict
          ? `${DESIGN_STD.ROTARY_INERTIA.CLAUSE_EN} / ${DESIGN_STD.ROTARY_INERTIA.CLAUSE_GB}`
          : DESIGN_STD.ROTARY_INERTIA.CLAUSE_EN
      },
      hasFrictionNonCompliance: frBelowStdMin || frollerBelowStdMin,
      hasAnyWarningOrFailure: !abOrderOk || frBelowStdMin || frollerBelowStdMin || jrotUnacknowledgedZero
    };
  }

  // Pure model reconciliation of Custom passenger counts when switching Preset (F-18):
  // Never leaves stale Custom passengers > new preset capacity; returns explicit adjustment record so UI never edits silently.
  function reconcileCustomPaxForPresetModel(customPax, presetCap, presetDefaults) {
    const cap = Number.isInteger(presetCap) && presetCap >= 1 ? presetCap : 1;
    const defUp = presetDefaults && Number.isInteger(presetDefaults.up) ? Math.max(0, Math.min(cap, presetDefaults.up)) : cap;
    const defDown = presetDefaults && Number.isInteger(presetDefaults.down) ? Math.max(0, Math.min(cap, presetDefaults.down)) : 0;

    const parseOne = (rawVal, fallback) => {
      const rawStr = (rawVal === null || rawVal === undefined) ? '' : String(rawVal).trim();
      const disp = rawStr !== '' ? rawStr : '?';
      const num = rawStr === '' ? NaN : Number(rawStr);
      if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) {
        return { next: fallback, changed: true, kind: 'resetInvalid', prevDisplay: disp };
      }
      if (num > cap) {
        return { next: cap, changed: true, kind: 'clampedToCap', prevDisplay: String(num) };
      }
      return { next: num, changed: false, kind: 'unchanged', prevDisplay: String(num) };
    };

    const rUp = parseOne(customPax ? customPax.up : '', defUp);
    const rDn = parseOne(customPax ? customPax.down : '', defDown);
    const adjusted = rUp.changed || rDn.changed;
    let reason = 'unchanged';
    if (rUp.kind === 'clampedToCap' || rDn.kind === 'clampedToCap') reason = 'clampedToCap';
    else if (rUp.kind === 'resetInvalid' || rDn.kind === 'resetInvalid') reason = 'resetInvalid';

    return {
      adjusted,
      reason,
      cap,
      prevUpDisplay: rUp.prevDisplay,
      prevDownDisplay: rDn.prevDisplay,
      nextUp: rUp.next,
      nextDown: rDn.next,
      upChanged: rUp.changed,
      downChanged: rDn.changed
    };
  }

  // Unified Trapezoidal / Triangular Kinematic Motion Model (shared by tripTime, RMS, stopping dist, charts & Tab 05)
  function computeKinematicProfile(L, v, aStart, abServ) {
    const dAccFull = (v * v) / (2 * aStart);
    const dDecFull = (v * v) / (2 * abServ);
    let isTriangular = false;
    let vPeak = v;
    let dAcc = dAccFull;
    let dDec = dDecFull;
    let distCruise = 0;
    let tAcc = 0;
    let tDec = 0;
    let tripTime = 0;
    if (dAccFull + dDecFull <= L) {
      distCruise = L - dAccFull - dDecFull;
      tAcc = v / aStart;
      tDec = v / abServ;
      tripTime = tAcc + tDec + distCruise / v;
    } else {
      isTriangular = true;
      vPeak = Math.sqrt((2 * L * aStart * abServ) / (aStart + abServ));
      dAcc = (vPeak * vPeak) / (2 * aStart);
      dDec = L - dAcc;
      distCruise = 0;
      tAcc = vPeak / aStart;
      tDec = vPeak / abServ;
      tripTime = tAcc + tDec;
    }
    const getKinematicsAt = (xPos, dirSign) => {
      const dir = dirSign === undefined ? 1 : (dirSign >= 0 ? 1 : -1);
      const sTr = Math.max(0, Math.min(L, dir > 0 ? xPos : (L - xPos)));
      const eps = 1e-6;
      if (sTr < dAcc - eps) {
        return { zone: 'acc', acc: aStart * dir, v: Math.sqrt(Math.max(0, 2 * aStart * sTr)) };
      }
      if (sTr > L - dDec + eps) {
        return { zone: 'dec', acc: -abServ * dir, v: Math.sqrt(Math.max(0, 2 * abServ * Math.max(0, L - sTr))) };
      }
      return { zone: 'cruise', acc: 0, v: vPeak };
    };
    const tCruise = (distCruise > 0 && vPeak > 0) ? (distCruise / vPeak) : 0;
    const stepKinematics = (xPos, dirSign, dtSec) => {
      const dir = dirSign === undefined ? 1 : (dirSign >= 0 ? 1 : -1);
      const x0 = Math.max(0, Math.min(L, Number(xPos) || 0));
      const dt = Math.max(0, Number(dtSec) || 0);
      if (L <= 0 || tripTime <= 0) {
        return { x: x0, frac: 0, dir, dxSigned: 0, v: 0, turnedAround: false, tElapsed: 0 };
      }
      const sTr0 = Math.max(0, Math.min(L, dir > 0 ? x0 : (L - x0)));
      let t0;
      if (sTr0 <= dAcc) {
        t0 = aStart > 0 ? Math.sqrt(Math.max(0, (2 * sTr0) / aStart)) : 0;
      } else if (sTr0 <= L - dDec) {
        t0 = tAcc + (vPeak > 0 ? (sTr0 - dAcc) / vPeak : 0);
      } else {
        t0 = tripTime - (abServ > 0 ? Math.sqrt(Math.max(0, (2 * Math.max(0, L - sTr0)) / abServ)) : 0);
      }
      t0 = Math.max(0, Math.min(tripTime, t0));
      const t1 = t0 + dt;
      if (t1 >= tripTime - 1e-12) {
        const xEnd = dir > 0 ? L : 0;
        return {
          x: xEnd,
          frac: dir > 0 ? 1 : 0,
          dir: -dir,
          dxSigned: xEnd - x0,
          v: 0,
          turnedAround: true,
          tElapsed: tripTime
        };
      }
      let sTr1, vEnd;
      if (t1 <= tAcc) {
        sTr1 = 0.5 * aStart * t1 * t1;
        vEnd = aStart * t1;
      } else if (t1 <= tAcc + tCruise) {
        sTr1 = dAcc + vPeak * (t1 - tAcc);
        vEnd = vPeak;
      } else {
        const rem = Math.max(0, tripTime - t1);
        sTr1 = L - 0.5 * abServ * rem * rem;
        vEnd = abServ * rem;
      }
      const x1 = Math.max(0, Math.min(L, dir > 0 ? sTr1 : (L - sTr1)));
      return {
        x: x1,
        frac: x1 / L,
        dir,
        dxSigned: x1 - x0,
        v: vEnd,
        turnedAround: false,
        tElapsed: t1
      };
    };
    return { isTriangular, vPeak, dAcc, dDec, distCruise, tAcc, tDec, tripTime, getKinematicsAt, stepKinematics };
  }

  // Midpoint quadrature helper for time-weighted RMS power integral over one kinematic segment
  function integrateRmsSegment(nSeg, duration, evalPowerAt) {
    if (duration <= 0) return 0;
    const dt = duration / nSeg;
    let sumP2dt = 0;
    for (let i = 0; i < nSeg; i++) {
      const pm = evalPowerAt(i, (i + 0.5) * dt);
      sumP2dt += pm * pm * dt;
    }
    return sumP2dt;
  }

  function computeFunicular(s, opts) {
    const lightMode = !!(opts && opts.tensionOnly);
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(Math.max(1e-9, 1 - sinA * sinA));
    const alphaDeg = Math.asin(Math.min(1, Math.max(-1, sinA))) * 180 / Math.PI;
    const gradePct = (sinA / cosA) * 100;
    const horizL = s.L * cosA;

    const trackGauge = Number.isFinite(s.trackGauge) ? s.trackGauge : DESIGN_STD.GEOM_DEFAULTS.TRACK_GAUGE_M;
    const windHeight = Number.isFinite(s.windHeight) ? s.windHeight : DESIGN_STD.GEOM_DEFAULTS.WIND_HEIGHT_M;
    const iceEnabled = !!s.iceEnabled;
    const snowEnabled = !!s.snowEnabled;
    const roofArea = Number.isFinite(s.roofArea) ? s.roofArea : DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2;

    // Optional carriage roof snow mass (GB 19402-2012 §3.6.8.3: 0.5 m * 0.4 kN/m³ = 0.20 kN/m²)
    // Added to rope tension, rolling resistance, braking inertia & motor power, NEVER to overturning restoring moment M_rest
    const wSnowN = snowEnabled ? (ENV_STD.SNOW_PRESSURE_KN_M2 * 1000 * roofArea) : 0;
    const wSnowKn = wSnowN / 1000;
    const mSnow = wSnowN / G;

    const maxPax = Math.max(s.cap, s.paxUp, s.paxDown);
    const snowPattern = snowEnabled ? ((opts && opts.snowPattern) || (s && s.snowPattern) || 'both') : 'none';
    const mSnow1 = (snowPattern === 'both' || snowPattern === 'car1') ? mSnow : 0;
    const mSnow2 = (snowPattern === 'both' || snowPattern === 'car2') ? mSnow : 0;
    const mEmpty = s.emptyMass;
    const mEmptyWithSnow = s.emptyMass + mSnow;
    const mFullNoSnow = s.emptyMass + maxPax * s.paxMass;
    const mFull = s.emptyMass + mSnow + maxPax * s.paxMass;
    const mUp = s.emptyMass + mSnow1 + s.paxUp * s.paxMass;
    const mDown = s.emptyMass + mSnow2 + s.paxDown * s.paxMass;

    const isClosed = s.ropeLoop === 'closed';
    const isSplicedRope = isClosed;
    const isGbMode = s.stdMode === 'EN_GB';
    // GB 19402-2012 §3.6.3 & §5.3.1-5.3.2: uphill starting inertial force uses 1.2x actual full load with min 0.15 m/s²
    const gbStartInertiaFactor = isGbMode ? DESIGN_STD.ACCEL.GB_START_INERTIA_FACTOR : 1.0;
    const aStartBaseForInertia = isGbMode ? Math.max(s.aStart, DESIGN_STD.ACCEL.GB_START_MIN_ACCEL) : s.aStart;
    const aStartInertial = gbStartInertiaFactor * aStartBaseForInertia;
    const gbStartInertia = {
      active: isGbMode,
      factor: gbStartInertiaFactor,
      minAccel: DESIGN_STD.ACCEL.GB_START_MIN_ACCEL,
      aStartBase: aStartBaseForInertia,
      aStartInertial,
      clause: DESIGN_STD.ACCEL.GB_START_INERTIA_CLAUSE
    };
    // Multi-groove drive sheave additional tension check is NEVER inferred from wrap angle alone
    const multiGrooveScope = {
      checked: false,
      inferredFromWrap: false,
      enClause: DESIGN_STD.SF_CABLE.MULTI_GROOVE_EN_CLAUSE,
      gbClause: DESIGN_STD.SF_CABLE.MULTI_GROOVE_GB_CLAUSE
    };
    const DbullM = s.Dbull / 1000;
    const mEqRot = s.Jrot / Math.pow(DbullM / 2, 2);

    // Lateral horizontal operating wind force perpendicular to track axis
    // BS EN 13107 §7.3.3.7, BS EN 13796-1 §6.2.3(b)(1) (cf = 1.2), GB 19402-2012 Table 2 (cf = 1.3)
    const cf = s.stdMode === 'EN_GB' ? ENV_STD.WIND_CF_GB : ENV_STD.WIND_CF_EN;
    const FwBase = s.windQ * 1000 * cf * s.windArea;
    const FwBaseKn = FwBase / 1000;

    // Conservative overturning restoring moment (empty carriage ONLY — no passengers, no roof snow)
    const Mrest = mEmpty * G * cosA * (trackGauge / 2);
    const MrestKnm = Mrest / 1000;

    // Out-of-service lateral wind overturning & explicit station shelter status (F-12)
    // Strictly decoupled from operating wind pressure (s.windQ) and operating wind/ice combinations (EN 12930 §7.2.4(a)).
    // EN 13796-1 §6.2.3(a) & §9.1: q = 1.20 kN/m², c_f = 1.2, S_ot >= 1.4 (unsheltered)
    // GB 19402-2012 §3.6.6.1, Table 2 & §8.2.5 Table 7: q = 0.80 kN/m², c_f = 1.3, S_ot >= 1.4 (unsheltered)
    const stationWindShelter = s.stationWindShelter === 'sheltered' ? 'sheltered' : ENV_STD.STATION_SHELTER_DEFAULT;
    const isStationSheltered = stationWindShelter === 'sheltered';
    const FwOosEn = ENV_STD.WIND_Q_OOS_EN * 1000 * ENV_STD.WIND_CF_EN * s.windArea;
    const FwOosEnKn = FwOosEn / 1000;
    const MotOosEn = FwOosEn * windHeight;
    const MotOosEnKnm = MotOosEn / 1000;
    const SotOosEn = MotOosEn > 1e-9 ? (Mrest / MotOosEn) : Infinity;

    const FwOosGb = ENV_STD.WIND_Q_OOS_GB * 1000 * ENV_STD.WIND_CF_GB * s.windArea;
    const FwOosGbKn = FwOosGb / 1000;
    const MotOosGb = FwOosGb * windHeight;
    const MotOosGbKnm = MotOosGb / 1000;
    const SotOosGb = MotOosGb > 1e-9 ? (Mrest / MotOosGb) : Infinity;

    // In EN mode, EN applies; in EN_GB (Strict), BOTH EN and GB apply independently (never weakens EN, never mixes q_EN * cf_GB)
    const oosGbStricter = isGbMode && (SotOosGb < SotOosEn - 1e-12);
    const oosGoverningStd = oosGbStricter ? 'GB' : 'EN';
    const SotOosGov = oosGbStricter ? SotOosGb : SotOosEn;
    const FwOosGov = oosGbStricter ? FwOosGb : FwOosEn;
    const FwOosGovKn = FwOosGov / 1000;
    const MotOosGov = oosGbStricter ? MotOosGb : MotOosEn;
    const MotOosGovKnm = MotOosGov / 1000;
    const oosMinSf = ENV_STD.OT_SF_OOS_MIN;
    const oosEnPass = SotOosEn >= oosMinSf - 1e-12;
    const oosGbPass = SotOosGb >= oosMinSf - 1e-12;
    const oosStatus = isStationSheltered
      ? 'na'
      : ((isGbMode ? (oosEnPass && oosGbPass) : oosEnPass) ? 'pass' : 'fail');

    const outOfServiceOverturning = {
      stationWindShelter,
      sheltered: isStationSheltered,
      applicable: !isStationSheltered,
      status: oosStatus,
      otSfMin: oosMinSf,
      governingStd: oosGoverningStd,
      Sot: SotOosGov,
      Fw: FwOosGov,
      FwKn: FwOosGovKn,
      Mot: MotOosGov,
      MotKnm: MotOosGovKnm,
      Mrest,
      MrestKnm,
      usesOperatingIceCombos: false,
      usesOperatingWindQ: false,
      en: {
        q: ENV_STD.WIND_Q_OOS_EN,
        cf: ENV_STD.WIND_CF_EN,
        Fw: FwOosEn,
        FwKn: FwOosEnKn,
        Mot: MotOosEn,
        MotKnm: MotOosEnKnm,
        Sot: SotOosEn,
        pass: oosEnPass,
        clause: ENV_STD.OOS_EN_CLAUSE
      },
      gb: {
        activeInMode: isGbMode,
        q: ENV_STD.WIND_Q_OOS_GB,
        cf: ENV_STD.WIND_CF_GB,
        Fw: FwOosGb,
        FwKn: FwOosGbKn,
        Mot: MotOosGb,
        MotKnm: MotOosGbKnm,
        Sot: SotOosGb,
        pass: oosGbPass,
        clause: ENV_STD.OOS_GB_CLAUSE
      },
      exemptionReasonCode: isStationSheltered ? 'station_wind_sheltered' : null
    };

    const { isTriangular, vPeak, dAcc, dDec, distCruise, tAcc, tDec, tripTime, getKinematicsAt, stepKinematics } = computeKinematicProfile(s.L, s.v, s.aStart, s.abServ);
    const stepEmergencyBrake = (xPos, dirSign, brakeVel, dtSec) => {
      const dir = dirSign === undefined ? 1 : (dirSign >= 0 ? 1 : -1);
      const x0 = Math.max(0, Math.min(s.L, Number(xPos) || 0));
      const v0 = Math.max(0, Number(brakeVel) || 0);
      const dt = Math.max(0, Number(dtSec) || 0);
      if (s.L <= 0 || v0 <= 1e-12 || dt <= 0 || s.abEmerg <= 0) {
        const vOut = v0 <= 1e-12 ? 0 : v0;
        return { x: x0, frac: s.L > 0 ? x0 / s.L : 0, brakeVel: vOut, dxSigned: 0, stopped: vOut <= 1e-9 };
      }
      const dtEff = Math.min(dt, v0 / s.abEmerg);
      const vNext = Math.max(0, v0 - s.abEmerg * dtEff);
      const dist = 0.5 * (v0 + vNext) * dtEff;
      const xRaw = x0 + dir * dist;
      const hitEnd = (xRaw <= 0 || xRaw >= s.L);
      const x1 = Math.max(0, Math.min(s.L, xRaw));
      const vOut = hitEnd ? 0 : (vNext <= 1e-9 ? 0 : vNext);
      return {
        x: x1,
        frac: x1 / s.L,
        brakeVel: vOut,
        dxSigned: x1 - x0,
        stopped: vOut <= 1e-9
      };
    };

    // Consistent drivetrain operating point (F-17):
    // In trapezoidal profiles vPeak === s.v; in triangular profiles the line never reaches s.v,
    // so Nbull, GR, Nmotor, Pmech, Pmotor, motorTorqueNom & IEC selection all refer consistently to vPeak.
    const vOpRef = vPeak;
    const NbullNominal = (60 * s.v) / (Math.PI * DbullM);
    const Nbull = (60 * vOpRef) / (Math.PI * DbullM);
    const GR = s.Nmotor / Nbull;
    const stopDistServ = (vPeak * vPeak) / (2 * s.abServ);
    const stopDistEmerg = (vPeak * vPeak) / (2 * s.abEmerg);
    const stopTimeServ = vPeak / s.abServ;
    const stopTimeEmerg = vPeak / s.abEmerg;
    const wrapRad = s.wrap * Math.PI / 180;
    const muZulNorm = DESIGN_STD.EULER_NORM_FACTOR * s.mu;
    const muZulEmerg = DESIGN_STD.EULER_EMERG_FACTOR * s.mu;
    const hasReturnSheave = isClosed;
    const ratioBull = s.Dbull / s.d;
    const ratioRet = hasReturnSheave ? (s.Dret / s.d) : null;
    // Reverse gearbox efficiency for braking power flow (bullwheel -> gearbox -> high-speed shaft):
    // taken equal to drivetrain efficiency s.eta (no unreferenced magic offset; lossless T_bull/GR also reported).
    const etaRev = s.eta;
    const TtripENAltCar = Math.max(
      DESIGN_STD.TTRIP.EN_MIN_KN,
      (DESIGN_STD.TTRIP.EN_CAR_SLOPE_FACTOR * mEmpty * G * sinA) / 1000
    );
    // Explicit wheel type & Abt passing-loop horizontal-bend friction per BS EN 12930:2015 §7.2.3
    // Steel wheels: 1.0% straight / 2.0% horizontal bends; Pneumatic tyres: 1.5% straight / 2.5% horizontal bends
    const wheelType = s.wheelType === 'pneumatic' ? 'pneumatic' : DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE;
    const wheelSpec = DESIGN_STD.WHEEL_FRICTION.TYPES[wheelType];
    const abtMinFr = wheelSpec.bend;
    const frAbt = Math.max(s.fr, abtMinFr);
    const xAbtStart = DESIGN_STD.ABT_LOOP.startFrac * s.L;
    const xAbtEnd = DESIGN_STD.ABT_LOOP.endFrac * s.L;
    const abtLoop = {
      startFrac: DESIGN_STD.ABT_LOOP.startFrac,
      endFrac: DESIGN_STD.ABT_LOOP.endFrac,
      xStart: xAbtStart,
      xEnd: xAbtEnd,
      wheelType,
      straightStdFr: wheelSpec.straight,
      minFr: abtMinFr,
      effectiveFr: frAbt,
      clause: DESIGN_STD.WHEEL_FRICTION.CLAUSE_EN
    };
    const isInAbtFrac = frac => frac >= abtLoop.startFrac - 1e-12 && frac <= abtLoop.endFrac + 1e-12;
    const isInAbtX = xVal => isInAbtFrac(s.L > 0 ? (xVal / s.L) : 0);
    const getAbtFr = frac => (isInAbtFrac(frac) ? frAbt : s.fr);

    // Separate return/deflection sheave bearing friction per BS EN 12930:2015 §7.1.2(d) & §7.2.3 / GB 19402-2012 §3.6.5 & §4.2.3
    // Roller bearings: 0.3% (0.003); Journal/plain bearings: 1.0% (0.010) of return-sheave bearing load (2*T0 in Closed Loop).
    // Drive-sheave (bullwheel) shaft bearing losses are already covered by drivetrain efficiency s.eta (zero double-counting).
    const sheaveBearingType = s.sheaveBearing === 'journal' ? 'journal' : DESIGN_STD.SHEAVE_BEARING.DEFAULT_TYPE;
    const fSheave = DESIGN_STD.SHEAVE_BEARING.TYPES[sheaveBearingType].coeff;
    const sheaveBearing = {
      type: sheaveBearingType,
      coeff: fSheave,
      appliedToReturnSheave: isClosed,
      returnSheaveBearingLoadKn: isClosed ? (2 * s.T0) : 0,
      returnSheaveFrictionKn: isClosed ? (2 * s.T0 * fSheave) : 0,
      branchDeltaKn: isClosed ? (s.T0 * fSheave) : 0,
      bullwheelBearingInEta: true,
      doubleCounted: false,
      clauseEn: DESIGN_STD.SHEAVE_BEARING.CLAUSE_EN,
      clauseGb: DESIGN_STD.SHEAVE_BEARING.CLAUSE_GB
    };

    // Exact kinematic-zone overlap with symmetric Abt passing loop [xAbtStart, xAbtEnd] (no artificial Abt effect when phase stays outside)
    const sCruiseStart = dAcc;
    const sCruiseEnd = isTriangular ? dAcc : Math.max(dAcc, s.L - dDec);
    const accEntersAbt = dAcc >= xAbtStart - 1e-12;
    const cruiseOverlapsAbt = sCruiseStart <= xAbtEnd + 1e-12 && sCruiseEnd >= xAbtStart - 1e-12;
    const decEntersAbt = (s.L - dDec) <= xAbtEnd + 1e-12;
    const abtZoneOverlap = {
      accEntersAbt,
      cruiseOverlapsAbt,
      decEntersAbt,
      accRange: accEntersAbt ? [xAbtStart, Math.min(dAcc, xAbtEnd)] : null,
      cruiseRange: cruiseOverlapsAbt ? [Math.max(sCruiseStart, xAbtStart), Math.min(sCruiseEnd, xAbtEnd)] : null,
      decRange: decEntersAbt ? [Math.max(s.L - dDec, xAbtStart), xAbtEnd] : null
    };

    // Precompute profile x coordinates only when profile output is requested (with sharp Abt entry/exit boundaries)
    let xSorted = null;
    if (!lightMode) {
      const Npts = 50;
      const xSet = new Set();
      for (let i = 0; i <= Npts; i++) xSet.add((i / Npts) * s.L);
      const epsX = Math.max(1e-4, s.L * 1e-5);
      [
        dAcc - epsX, dAcc, dAcc + epsX,
        s.L - dDec - epsX, s.L - dDec, s.L - dDec + epsX,
        dDec - epsX, dDec, dDec + epsX,
        s.L - dAcc - epsX, s.L - dAcc, s.L - dAcc + epsX,
        xAbtStart - epsX, xAbtStart, xAbtEnd, xAbtEnd + epsX
      ].forEach(xv => {
        if (xv > 0 && xv < s.L) xSet.add(xv);
      });
      xSorted = Array.from(xSet).sort((a, b) => a - b);
    }

    // Core single-combination solver (evaluates ONE exact (qEff, windFactor) state — never mixes 100% wind + 100% ice)
    function solveSingleState(qEff, windFactor, buildProfile, skipRms) {
      const ropeMassTotal = isClosed ? (2 * qEff * s.L) : (qEff * s.L);
      const mLinActive = mUp + mDown + ropeMassTotal;
      const mLinWorst = mFull + mEmptyWithSnow + ropeMassTotal;
      const mEffActive = mLinActive + mEqRot;

      const Fw = FwBase * windFactor;
      const Mot = Fw * windHeight;
      const Sot = Mot > 1e-9 ? (Mrest / Mot) : Infinity;

      function getTensionsAt(x, acc, m1, m2, frLocal, motionDir) {
        const frUse = frLocal !== undefined ? frLocal : s.fr;
        const mDir = motionDir !== undefined ? motionDir : 1;
        const T0N = isClosed ? s.T0 * 1000 : 0;
        const fSheaveEff = isClosed ? fSheave : 0;
        const T0_1 = T0N * (1 + mDir * fSheaveEff);
        const T0_2 = T0N * (1 - mDir * fSheaveEff);
        const ropeLen1 = isClosed ? s.L : Math.max(0, s.L - x);
        const ropeLen2 = isClosed ? s.L : Math.max(0, x);

        const T1 = T0_1
          + m1 * G * (sinA + mDir * frUse * cosA)
          + qEff * ropeLen1 * G * (sinA + mDir * s.froller * cosA)
          + (m1 + qEff * ropeLen1) * acc;

        const T2 = T0_2
          + m2 * G * (sinA - mDir * frUse * cosA)
          + qEff * ropeLen2 * G * (sinA - mDir * s.froller * cosA)
          - (m2 + qEff * ropeLen2) * acc;

        return { T1: T1 / 1000, T2: T2 / 1000 };
      }

      // Haul-rope tension at the carrier truck / running gear (uphill attachment of Car 1 & Car 2).
      // Closed loop: counter rope below Car 1 has length x, below Car 2 has length (L - x);
      //   the haul rope above each car does NOT load that car's running-gear attachment.
      // Open loop: no counter rope (tailLen1 = tailLen2 = 0, T0 = 0).
      function getCarTensionsAt(x, acc, m1, m2, frLocal, motionDir) {
        const frUse = frLocal !== undefined ? frLocal : s.fr;
        const mDir = motionDir !== undefined ? motionDir : 1;
        const T0N = isClosed ? s.T0 * 1000 : 0;
        const fSheaveEff = isClosed ? fSheave : 0;
        const T0_1 = T0N * (1 + mDir * fSheaveEff);
        const T0_2 = T0N * (1 - mDir * fSheaveEff);
        const tailLen1 = isClosed ? Math.max(0, Math.min(s.L, x)) : 0;
        const tailLen2 = isClosed ? Math.max(0, Math.min(s.L, s.L - x)) : 0;

        const Tcar1 = T0_1
          + m1 * G * (sinA + mDir * frUse * cosA)
          + qEff * tailLen1 * G * (sinA + mDir * s.froller * cosA)
          + (m1 + qEff * tailLen1) * acc;

        const Tcar2 = T0_2
          + m2 * G * (sinA - mDir * frUse * cosA)
          + qEff * tailLen2 * G * (sinA - mDir * s.froller * cosA)
          - (m2 + qEff * tailLen2) * acc;

        return { Tcar1: Tcar1 / 1000, Tcar2: Tcar2 / 1000 };
      }

      const uniqueXs = arr => {
        const out = [];
        for (const v of arr) {
          const vc = Math.max(0, Math.min(s.L, v));
          if (!out.some(u => Math.abs(u - vc) < 1e-9)) out.push(vc);
        }
        return out;
      };
      const evalTensionAtX = (xPos, acc, m1, m2, dir) => {
        const frUsed = getAbtFr(s.L > 0 ? (xPos / s.L) : 0);
        return { ten: getTensionsAt(xPos, acc, m1, m2, frUsed, dir), frUsed, inAbt: isInAbtX(xPos) };
      };

      // Complete bidirectional normal-operation regimes per BS EN 12930 §7.2.2(a),(b), §7.2.3, §8.1(a), §8.2.1 & GB 19402 §3.6.3, §3.6.4.1, §5.3.4:
      // Forward (+1) & Reverse (-1), Start (±aStartInertial), Cruise (0) & Service Brake (∓abServ),
      // with Abt horizontal-bend friction applied strictly where each kinematic phase enters [0.36L, 0.64L].
      const startTen = evalTensionAtX(0, aStartInertial, mUp, mDown, +1).ten;
      const cruiseRepX = cruiseOverlapsAbt
        ? ((0.5 * s.L >= sCruiseStart - 1e-12 && 0.5 * s.L <= sCruiseEnd + 1e-12)
          ? (0.5 * s.L)
          : 0.5 * (Math.max(sCruiseStart, xAbtStart) + Math.min(sCruiseEnd, xAbtEnd)))
        : sCruiseStart;
      const cruiseTen = evalTensionAtX(cruiseRepX, 0, mUp, mDown, +1).ten;

      // Consistent electrical power sign & efficiency for motoring (+P/eta) and regenerative (-|P|*eta) modes
      const calcElecPowerKw = pMechKw => (pMechKw >= 0 ? (pMechKw / s.eta) : (pMechKw * s.eta));

      // Bidirectional starting peripheral force over the actual acceleration interval sTr in [0, dAcc]
      // (breakaway / starting force at x=0 or Abt entry — NEVER multiplied by vPeak as a fake profile peak power!)
      const evalDirectionalStart = dir => {
        const sCands = accEntersAbt ? uniqueXs([0, xAbtStart, Math.min(dAcc, xAbtEnd)]) : [0];
        let best = null;
        for (const sTr of sCands) {
          const xPos = dir > 0 ? sTr : (s.L - sTr);
          const ev = evalTensionAtX(xPos, dir * aStartInertial, mUp, mDown, dir);
          const fu = dir * (ev.ten.T1 - ev.ten.T2) + (mEqRot * aStartInertial) / 1000;
          if (!best || fu > best.FuStart + 1e-12) {
            best = { dir, x: xPos, sTr, inAbt: ev.inAbt, frUsed: ev.frUsed, T1: ev.ten.T1, T2: ev.ten.T2, FuStart: fu };
          }
        }
        return best;
      };
      const startFwdDrive = evalDirectionalStart(+1);
      const startRevDrive = evalDirectionalStart(-1);
      const FuStartFwd = startFwdDrive.FuStart;
      const FuStartRev = startRevDrive.FuStart;

      // Exact maximum nominal cruise demand over the full constant-speed interval sTr in [dAcc, L - dDec] in both directions,
      // including exact Abt passing-loop entry/exit boundaries when [dAcc, L - dDec] overlaps [0.36L, 0.64L].
      // When the profile is triangular (distCruise = 0), evaluated strictly at sTr = dAcc (Abt applied only if dAcc in [0.36L, 0.64L]).
      const evalDirectionalCruise = dir => {
        const sStart = sCruiseStart;
        const sEnd = sCruiseEnd;
        const rawCands = isTriangular ? [sStart] : [sStart, 0.5 * (sStart + sEnd), sEnd];
        if (cruiseOverlapsAbt) {
          rawCands.push(Math.max(sStart, xAbtStart), Math.min(sEnd, xAbtEnd));
          if (0.5 * s.L >= sStart - 1e-12 && 0.5 * s.L <= sEnd + 1e-12) rawCands.push(0.5 * s.L);
        }
        const sCandidates = uniqueXs(rawCands);
        const xStart = dir > 0 ? sStart : (s.L - sStart);
        const xEnd = dir > 0 ? sEnd : (s.L - sEnd);
        let best = null;
        for (const sTr of sCandidates) {
          const xPos = dir > 0 ? sTr : (s.L - sTr);
          const ev = evalTensionAtX(xPos, 0, mUp, mDown, dir);
          const fuSigned = dir * (ev.ten.T1 - ev.ten.T2);
          const fuMot = Math.max(0, fuSigned);
          if (!best || fuMot > best.FuNom + 1e-12 || (Math.abs(fuMot - best.FuNom) <= 1e-12 && fuSigned > best.fuSigned + 1e-12)) {
            best = {
              dir, x: xPos, sTr, xStart, xEnd, inAbt: ev.inAbt, frUsed: ev.frUsed,
              T1: ev.ten.T1, T2: ev.ten.T2, fuSigned, FuNom: fuMot
            };
          }
        }
        const PmechDir = best.FuNom * vPeak;
        const PshaftDir = PmechDir / s.eta;
        const PmotorDir = PshaftDir * s.Ks;
        return Object.assign(best, {
          Pmech: PmechDir,
          PshaftNom: PshaftDir,
          Pmotor: PmotorDir,
          hasConstantSpeed: !isTriangular,
          regime: isTriangular ? 'triangularPeak' : 'constantSpeed'
        });
      };

      const cruiseFwdDrive = evalDirectionalCruise(+1);
      const cruiseRevDrive = evalDirectionalCruise(-1);
      const FuNomFwd = cruiseFwdDrive.FuNom;
      const FuNomRev = cruiseRevDrive.FuNom;
      const PmechFwd = cruiseFwdDrive.Pmech;
      const PmechRev = cruiseRevDrive.Pmech;
      const PmotorFwd = cruiseFwdDrive.Pmotor;
      const PmotorRev = cruiseRevDrive.Pmotor;

      // Exact Peak Electrical Power from the true speed & force profile P(x) in both directions (F-17):
      // Evaluates acceleration [0, dAcc] (including Open-Loop analytical interior stationary point s* = F0/(3k) & Abt cuts),
      // constant-speed cruise [dAcc, L - dDec] (incl. Abt), and service deceleration [L - dDec, L].
      const kOpenRope = isClosed ? 0 : (2 * qEff * G * sinA) / 1000;
      const evalDirectionalPeakPower = (dir, cruiseDir) => {
        let best = {
          dir, x: dir > 0 ? dAcc : (s.L - dAcc), sTr: dAcc, zone: 'acc',
          v: vPeak, acc: dir * aStartInertial, inAbt: isInAbtX(dir > 0 ? dAcc : (s.L - dAcc)),
          frUsed: getAbtFr((dir > 0 ? dAcc : (s.L - dAcc)) / s.L),
          Fu: 0, Pmech: 0, Ppeak: 0
        };
        const consider = cand => {
          if (cand.Ppeak > best.Ppeak + 1e-12) best = cand;
        };
        const splitIntervalByAbt = (sLo, sHi) => {
          const pts = [sLo, sHi];
          for (const xb of [xAbtStart, xAbtEnd]) {
            const sb = dir > 0 ? xb : (s.L - xb);
            if (sb > sLo + 1e-9 && sb < sHi - 1e-9) pts.push(sb);
          }
          pts.sort((a, b) => a - b);
          const out = [];
          for (let i = 0; i < pts.length - 1; i++) {
            if (pts[i + 1] - pts[i] > 1e-9) out.push([pts[i], pts[i + 1]]);
          }
          return out;
        };

        // 1. Acceleration zone sTr in [0, dAcc] with acc = dir * aStartInertial (preserves GB §3.6.3 1.2x inertia)
        if (dAcc > 1e-9 && s.aStart > 0) {
          for (const [sA, sB] of splitIntervalByAbt(0, dAcc)) {
            const sMid = 0.5 * (sA + sB);
            const xMid = dir > 0 ? sMid : (s.L - sMid);
            const inAbtSub = isInAbtX(xMid);
            const frSub = inAbtSub ? frAbt : s.fr;
            const evalAccAtS = sVal => {
              const xPos = dir > 0 ? sVal : (s.L - sVal);
              const ten = getTensionsAt(xPos, dir * aStartInertial, mUp, mDown, frSub, dir);
              const fu = dir * (ten.T1 - ten.T2) + (mEqRot * aStartInertial) / 1000;
              const vLoc = Math.abs(sVal - dAcc) <= 1e-9 ? vPeak : Math.sqrt(Math.max(0, 2 * s.aStart * sVal));
              const pm = fu * vLoc;
              const pe = Math.max(0, calcElecPowerKw(pm));
              return { dir, x: xPos, sTr: sVal, zone: 'acc', v: vLoc, acc: dir * aStartInertial, inAbt: inAbtSub, frUsed: frSub, Fu: fu, Pmech: pm, Ppeak: pe };
            };
            const recA = evalAccAtS(sA);
            const recB = evalAccAtS(sB);
            if (sA > 1e-9) consider(recA);
            consider(recB);
            if (kOpenRope > 1e-12) {
              const f0Sub = recA.Fu + kOpenRope * sA;
              const sStar = f0Sub / (3 * kOpenRope);
              if (sStar > sA + 1e-9 && sStar < sB - 1e-9) {
                consider(evalAccAtS(sStar));
              }
            }
          }
        }

        // 2. Constant-speed cruise zone (acc = 0, v = vPeak)
        if (cruiseDir) {
          const pmC = cruiseDir.FuNom * vPeak;
          const peC = Math.max(0, calcElecPowerKw(pmC));
          consider({
            dir, x: cruiseDir.x, sTr: cruiseDir.sTr, zone: 'cruise', v: vPeak, acc: 0,
            inAbt: cruiseDir.inAbt, frUsed: cruiseDir.frUsed, Fu: cruiseDir.FuNom, Pmech: pmC, Ppeak: peC
          });
        }

        // 3. Service deceleration zone sTr in [L - dDec, L]
        if (dDec > 1e-9 && s.abServ > 0) {
          const sDec0 = Math.max(0, s.L - dDec);
          for (const [sA, sB] of splitIntervalByAbt(sDec0, s.L)) {
            const sMid = 0.5 * (sA + sB);
            const xMid = dir > 0 ? sMid : (s.L - sMid);
            const inAbtSub = isInAbtX(xMid);
            const frSub = inAbtSub ? frAbt : s.fr;
            const evalDecAtS = sVal => {
              const xPos = dir > 0 ? sVal : (s.L - sVal);
              const uRem = Math.max(0, s.L - sVal);
              const ten = getTensionsAt(xPos, -dir * s.abServ, mUp, mDown, frSub, dir);
              const fu = dir * (ten.T1 - ten.T2) - (mEqRot * s.abServ) / 1000;
              const vLoc = Math.abs(sVal - sDec0) <= 1e-9 ? vPeak : Math.sqrt(Math.max(0, 2 * s.abServ * uRem));
              const pm = fu * vLoc;
              const pe = Math.max(0, calcElecPowerKw(pm));
              return { dir, x: xPos, sTr: sVal, zone: 'dec', v: vLoc, acc: -dir * s.abServ, inAbt: inAbtSub, frUsed: frSub, Fu: fu, Pmech: pm, Ppeak: pe };
            };
            const recA = evalDecAtS(sA);
            const recB = evalDecAtS(sB);
            consider(recA);
            if (sB < s.L - 1e-9) consider(recB);
            if (kOpenRope > 1e-12) {
              const uB = Math.max(0, s.L - sB);
              const uA = Math.max(0, s.L - sA);
              const fEnd = recB.Fu - kOpenRope * uB;
              const uStar = -fEnd / (3 * kOpenRope);
              if (uStar > uB + 1e-9 && uStar < uA - 1e-9) {
                consider(evalDecAtS(s.L - uStar));
              }
            }
          }
        }
        return best;
      };

      const peakFwdDrive = evalDirectionalPeakPower(+1, cruiseFwdDrive);
      const peakRevDrive = evalDirectionalPeakPower(-1, cruiseRevDrive);
      const PpeakFwd = peakFwdDrive.Ppeak;
      const PpeakRev = peakRevDrive.Ppeak;

      // Piecewise-exact Time-Weighted Cycle RMS Power in both directions (splits each kinematic segment at exact Abt entry/exit crossing times)
      const computeCycleRms = dir => {
        if (tripTime <= 0) return dir > 0 ? PmotorFwd : PmotorRev;
        const nSeg = 20;
        const tCruise = distCruise > 0 ? distCruise / vPeak : 0;
        const evalElecAt = (sTr, accMag, vMag) => {
          const xm = dir > 0 ? sTr : (s.L - sTr);
          const accSigned = dir * accMag;
          const ten = getTensionsAt(xm, accSigned, mUp, mDown, getAbtFr(xm / s.L), dir);
          const fuSigned = (ten.T1 - ten.T2) + (mEqRot * accSigned) / 1000;
          return calcElecPowerKw(fuSigned * (dir * vMag));
        };
        const integrateSplit = (dur, rawCuts, evalAtT) => {
          if (dur <= 0) return 0;
          const cuts = [0];
          for (const tc of rawCuts) {
            if (tc > 1e-9 && tc < dur - 1e-9 && !cuts.some(u => Math.abs(u - tc) < 1e-9)) cuts.push(tc);
          }
          cuts.push(dur);
          cuts.sort((a, b) => a - b);
          let total = 0;
          for (let k = 0; k < cuts.length - 1; k++) {
            const tA = cuts[k];
            const subDur = cuts[k + 1] - tA;
            if (subDur > 1e-12) {
              total += integrateRmsSegment(nSeg, subDur, (_i, tLocal) => evalAtT(tA + tLocal));
            }
          }
          return total;
        };

        const accCuts = [];
        for (const xc of [xAbtStart, xAbtEnd]) {
          if (xc > 1e-9 && xc < dAcc - 1e-9 && s.aStart > 0) accCuts.push(Math.sqrt((2 * xc) / s.aStart));
        }
        const cruiseCuts = [];
        if (tCruise > 0 && vPeak > 0) {
          for (const xc of [xAbtStart, xAbtEnd]) {
            if (xc > dAcc + 1e-9 && xc < (s.L - dDec) - 1e-9) cruiseCuts.push((xc - dAcc) / vPeak);
          }
        }
        const decCuts = [];
        if (tDec > 0 && s.abServ > 0) {
          const sDec0 = s.L - dDec;
          for (const xc of [xAbtStart, xAbtEnd]) {
            if (xc > sDec0 + 1e-9 && xc < s.L - 1e-9) {
              const disc = Math.max(0, vPeak * vPeak - 2 * s.abServ * (xc - sDec0));
              decCuts.push((vPeak - Math.sqrt(disc)) / s.abServ);
            }
          }
        }

        const sumP2dt =
          integrateSplit(tAcc, accCuts, tm => evalElecAt(0.5 * s.aStart * tm * tm, aStartInertial, s.aStart * tm)) +
          integrateSplit(tCruise, cruiseCuts, tm => evalElecAt(dAcc + vPeak * tm, 0, vPeak)) +
          integrateSplit(tDec, decCuts, tau => {
            const sTr = (s.L - dDec) + vPeak * tau - 0.5 * s.abServ * tau * tau;
            const vm = Math.max(0, vPeak - s.abServ * tau);
            return evalElecAt(sTr, -s.abServ, vm);
          });
        return Math.sqrt(sumP2dt / tripTime);
      };

      const PrmsFwd = skipRms ? PmotorFwd : computeCycleRms(+1);
      const PrmsRev = skipRms ? PmotorRev : computeCycleRms(-1);

      const reqIECFwd = Math.max(PmotorFwd, PrmsFwd * s.Ks, PpeakFwd / DESIGN_STD.IEC_PEAK_DIVISOR);
      const reqIECRev = Math.max(PmotorRev, PrmsRev * s.Ks, PpeakRev / DESIGN_STD.IEC_PEAK_DIVISOR);

      const startRevGov = FuStartRev > FuStartFwd + 1e-12;
      const govStart = startRevGov ? startRevDrive : startFwdDrive;
      const FuStart = govStart.FuStart;

      const peakRevGov = PpeakRev > PpeakFwd + 1e-12;
      const govPeak = peakRevGov ? peakRevDrive : peakFwdDrive;
      const Ppeak = govPeak.Ppeak;

      const cruiseRevGov = FuNomRev > FuNomFwd + 1e-12;
      const govCruise = cruiseRevGov ? cruiseRevDrive : cruiseFwdDrive;
      const FuNom = govCruise.FuNom;
      const Pmech = govCruise.Pmech;
      const PshaftNom = govCruise.PshaftNom;
      const Pmotor = govCruise.Pmotor;

      const rmsRevGov = PrmsRev > PrmsFwd + 1e-12;
      const Prms = rmsRevGov ? PrmsRev : PrmsFwd;

      const reqRevGov = reqIECRev > reqIECFwd + 1e-12;
      const reqIEC = Math.max(Pmotor, Prms * s.Ks, Ppeak / DESIGN_STD.IEC_PEAK_DIVISOR);
      const driveGoverningDir = reqRevGov ? -1 : +1;
      const peakReq = Ppeak / DESIGN_STD.IEC_PEAK_DIVISOR;
      const rmsReq = Prms * s.Ks;
      const driveGoverningCriterion = (Pmotor >= rmsReq - 1e-12 && Pmotor >= peakReq - 1e-12)
        ? 'Pmotor'
        : (rmsReq >= peakReq - 1e-12 ? 'Prms' : 'Ppeak');

      const foundIEC = IEC_MOTORS.find(p => p >= reqIEC);
      const motorOutOfRange = foundIEC === undefined;
      const motorIEC = motorOutOfRange ? null : foundIEC;

      // Explicit design-assumption breakdown & IEC frame impact for Ks and Ppeak/1.6 (F-17)
      const DA = DESIGN_STD.DRIVE_ASSUMPTIONS;
      const rawContinuousReq = Math.max(PshaftNom, Prms);
      const rawFoundIEC = IEC_MOTORS.find(p => p >= rawContinuousReq);
      const rawOutOfRange = rawFoundIEC === undefined;
      const rawIecMotor = rawOutOfRange ? null : rawFoundIEC;
      const ksOnlyReq = Math.max(Pmotor, rmsReq);
      const ksOnlyFoundIEC = IEC_MOTORS.find(p => p >= ksOnlyReq);
      const ksOnlyOutOfRange = ksOnlyFoundIEC === undefined;
      const ksOnlyIecMotor = ksOnlyOutOfRange ? null : ksOnlyFoundIEC;
      const ksUpgradedIec = (rawIecMotor === null && ksOnlyIecMotor === null)
        ? false
        : (ksOnlyIecMotor === null || (rawIecMotor !== null && ksOnlyIecMotor > rawIecMotor));
      const peakDivisorUpgradedIec = (ksOnlyIecMotor === null && motorIEC === null)
        ? false
        : (motorIEC === null || (ksOnlyIecMotor !== null && motorIEC > ksOnlyIecMotor));
      const assumptionsUpgradedIec = (rawIecMotor === null && motorIEC === null)
        ? false
        : (motorIEC === null || (rawIecMotor !== null && motorIEC > rawIecMotor));

      const motorSelection = {
        governingCriterion: driveGoverningCriterion,
        governingDir: driveGoverningDir,
        assumptions: {
          Ks: { value: s.Ks, isStandardMandate: DA.KS_IS_STANDARD_MANDATE, label: 'designAssumption' },
          peakDivisor: { value: DESIGN_STD.IEC_PEAK_DIVISOR, isStandardMandate: DA.PEAK_DIVISOR_IS_STANDARD_MANDATE, label: 'designAssumption' },
          iecCatalogRef: { standard: 'IEC 60034-1', inProjectRefs: DA.IEC_CATALOG_IN_PROJECT_REFS, refText: DA.IEC_REF },
          peakLimitsRef: { enClause: DA.EN_PEAK_CLAUSE, gbClause: DA.GB_DRIVE_CLAUSE, enRmsClause: DA.EN_RMS_CLAUSE }
        },
        candidates: {
          PshaftNom,
          Prms,
          Pmotor,
          rmsFactored: rmsReq,
          peakProfile: Ppeak,
          peakFactored: peakReq
        },
        rawContinuousReq,
        rawIecMotor,
        rawOutOfRange,
        ksOnlyReq,
        ksOnlyIecMotor,
        ksOnlyOutOfRange,
        reqIEC,
        motorIEC,
        motorOutOfRange,
        ksUpgradedIec,
        peakDivisorUpgradedIec,
        assumptionsUpgradedIec
      };

      // Consistent motor shaft torques at the exact speed corresponding to each operating point (F-17)
      const operatingMotorRpm = s.Nmotor; // Consistent with GR = s.Nmotor / Nbull(vPeak)
      const motorTorqueShaft = (DESIGN_STD.TORQUE_KW_RPM_FACTOR * PshaftNom) / operatingMotorRpm;
      const motorTorqueNom = (DESIGN_STD.TORQUE_KW_RPM_FACTOR * Pmotor) / operatingMotorRpm;
      const peakProfileSpeedRpm = vPeak > 1e-9 ? (operatingMotorRpm * (govPeak.v / vPeak)) : 0;
      const motorTorquePeak = peakProfileSpeedRpm > 1e-9
        ? (DESIGN_STD.TORQUE_KW_RPM_FACTOR * Ppeak) / peakProfileSpeedRpm
        : 0;
      const motorTorqueStart = (FuStart * 1000 * (DbullM / 2)) / (GR * s.eta);
      const motorTorqueIecRated = motorIEC !== null ? (DESIGN_STD.TORQUE_KW_RPM_FACTOR * motorIEC) / s.Nmotor : null;
      const driveTorque = {
        operatingLineSpeedMs: vOpRef,
        nominalInputSpeedMs: s.v,
        operatingBullRpm: Nbull,
        nominalBullRpm: NbullNominal,
        operatingMotorRpm,
        gearboxRatio: GR,
        referencedToTriangularPeak: isTriangular,
        shaftNomNm: motorTorqueShaft,
        designNomNm: motorTorqueNom,
        peakProfileNm: motorTorquePeak,
        peakProfileSpeedRpm,
        peakProfileLineSpeedMs: govPeak.v,
        startBreakawayNm: motorTorqueStart,
        iecRatedNm: motorTorqueIecRated
      };

      const driveEnvelope = {
        governingDir: driveGoverningDir,
        governingCriterion: driveGoverningCriterion,
        start: {
          dir: govStart.dir, x: govStart.x, inAbt: govStart.inAbt, frUsed: govStart.frUsed,
          Fu: FuStart, Ppeak
        },
        peakPower: {
          dir: govPeak.dir, x: govPeak.x, sTr: govPeak.sTr, zone: govPeak.zone,
          v: govPeak.v, acc: govPeak.acc, inAbt: govPeak.inAbt, frUsed: govPeak.frUsed,
          Fu: govPeak.Fu, Pmech: govPeak.Pmech, Ppeak
        },
        cruise: {
          dir: govCruise.dir, x: govCruise.x, xStart: govCruise.xStart, xEnd: govCruise.xEnd,
          inAbt: govCruise.inAbt, frUsed: govCruise.frUsed,
          T1: govCruise.T1, T2: govCruise.T2, Fu: FuNom, Pmech, PshaftNom, Pmotor,
          hasConstantSpeed: govCruise.hasConstantSpeed, regime: govCruise.regime
        },
        rms: { dir: rmsRevGov ? -1 : +1, Prms },
        motorSelection,
        driveTorque,
        forward: {
          dir: +1, FuStart: FuStartFwd, startX: startFwdDrive.x, startInAbt: startFwdDrive.inAbt,
          Ppeak: PpeakFwd, peakX: peakFwdDrive.x, peakZone: peakFwdDrive.zone, peakV: peakFwdDrive.v,
          FuNom: FuNomFwd, Pmech: PmechFwd, PshaftNom: cruiseFwdDrive.PshaftNom,
          Pmotor: PmotorFwd, Prms: PrmsFwd, reqIEC: reqIECFwd,
          cruiseX: cruiseFwdDrive.x, cruiseInAbt: cruiseFwdDrive.inAbt,
          hasConstantSpeed: cruiseFwdDrive.hasConstantSpeed, cruiseRegime: cruiseFwdDrive.regime
        },
        reverse: {
          dir: -1, FuStart: FuStartRev, startX: startRevDrive.x, startInAbt: startRevDrive.inAbt,
          Ppeak: PpeakRev, peakX: peakRevDrive.x, peakZone: peakRevDrive.zone, peakV: peakRevDrive.v,
          FuNom: FuNomRev, Pmech: PmechRev, PshaftNom: cruiseRevDrive.PshaftNom,
          Pmotor: PmotorRev, Prms: PrmsRev, reqIEC: reqIECRev,
          cruiseX: cruiseRevDrive.x, cruiseInAbt: cruiseRevDrive.inAbt,
          hasConstantSpeed: cruiseRevDrive.hasConstantSpeed, cruiseRegime: cruiseRevDrive.regime
        }
      };

      // Worst static holding & braking torque: favourable line friction neglected per unfavourable-load principle
      // (BS EN 12929-1 §10.2.4 & BS EN 12930 §7.5.1, motionDir = 0).
      // When roof snow is enabled, evaluate BOTH two-sided snow (max inertia) and one-sided snow (max imbalance, F-17).
      const bullR = DbullM / 2;
      const evalBrakeLoadPair = (pairId, m1B, m2B) => {
        const d1 = getTensionsAt(0, 0, m1B, m2B, s.fr, 0);
        const d2 = getTensionsAt(s.L, 0, m1B, m2B, s.fr, 0);
        const diffN = Math.max(0, (d1.T1 - d1.T2), (d2.T1 - d2.T2)) * 1000;
        const mStat = diffN * bullR;
        const mEff = (m1B + m2B + ropeMassTotal) + mEqRot;
        const tPerDecel = mEff * bullR;
        return {
          pairId,
          mStat,
          mEff,
          tPerDecel,
          mDynServ: tPerDecel * s.abServ,
          mDynEmerg: tPerDecel * s.abEmerg,
          tApplyServ: mStat + tPerDecel * s.abServ,
          tApplyEmerg: mStat + tPerDecel * s.abEmerg
        };
      };
      const brakePairBoth = evalBrakeLoadPair('both', mFull, mEmptyWithSnow);
      const brakePairs = snowEnabled ? [evalBrakeLoadPair('oneSide', mFull, mEmpty), brakePairBoth] : [brakePairBoth];
      const govStatPair = brakePairs.reduce((a, b) => (b.mStat > a.mStat + 1e-9 ? b : a), brakePairs[0]);
      const govServPair = brakePairs.reduce((a, b) => (b.tApplyServ > a.tApplyServ + 1e-9 ? b : a), brakePairs[0]);
      const govEmergPair = brakePairs.reduce((a, b) => (b.tApplyEmerg > a.tApplyEmerg + 1e-9 ? b : a), brakePairs[0]);

      const MstatBull = govStatPair.mStat;
      const MdynServ = govServPair.mDynServ;
      const MdynEmerg = govEmergPair.mDynEmerg;

      // Applied / controlled braking torque at bullwheel to achieve target a_b across both symmetric & one-sided snow (NO Sb on M_dyn!)
      const TbrakeServBull = govServPair.tApplyServ;
      const TbrakeEmergBull = govEmergPair.tApplyEmerg;

      // Designer static holding capacity (Sb is a transparent design assumption applied ONLY to M_stat, NOT a general EN/GB mandate)
      const TbrakeHoldCapBull = s.Sb * MstatBull;
      const TbrakeServCapBull = Math.max(TbrakeServBull, TbrakeHoldCapBull);
      const TbrakeEmergCapBull = Math.max(TbrakeEmergBull, TbrakeHoldCapBull);

      // Gearbox braking power-flow conversion (bullwheel -> gearbox -> high-speed shaft):
      // P_hs = etaRev * P_bull => T_hs = (T_bull * etaRev) / GR; lossless conservative reference: T_hs,0 = T_bull / GR.
      const TbrakeServHigh = (TbrakeServBull * etaRev) / GR;
      const TbrakeServHighNoLoss = TbrakeServBull / GR;
      const TbrakeEmergHigh = (TbrakeEmergBull * etaRev) / GR; // Kinematic reference only; safety brake MUST act directly on bullwheel
      const TbrakeEmergHighNoLoss = TbrakeEmergBull / GR;
      const TbrakeHoldCapHigh = (TbrakeHoldCapBull * etaRev) / GR;
      const TbrakeHoldCapHighNoLoss = TbrakeHoldCapBull / GR;
      const TbrakeServCapHigh = (TbrakeServCapBull * etaRev) / GR;
      const TbrakeServCapHighNoLoss = TbrakeServCapBull / GR;
      const TbrakeEmergCapHigh = (TbrakeEmergCapBull * etaRev) / GR;
      const TbrakeEmergCapHighNoLoss = TbrakeEmergCapBull / GR;

      // Separate structured braking model: applied torque, capacity, resulting decelerations, HS power-flow, location & GB §5.5.2
      const BR = DESIGN_STD.BRAKE;
      const buildBrakeChannel = (role, abDesign, govPair, Mdyn, Tapply, Tcap, Ths, ThsNoLoss, TcapHs, TcapHsNoLoss, hsAllowed) => {
        const chMstat = govPair.mStat;
        const chTPerDecel = govPair.tPerDecel;
        const decelDownCtrl = chTPerDecel > 1e-9 ? ((Tapply - chMstat) / chTPerDecel) : abDesign;
        // Worst unregulated uphill deceleration (largest gravity aid MstatBull with smallest inertia pair)
        const decelUpUnreg = Math.max(...brakePairs.map(bp => (bp.tPerDecel > 1e-9 ? ((Tapply + bp.mStat) / bp.tPerDecel) : abDesign)));
        const remFac = BR.GB_REMAINING_FACTOR;
        const torque85Bull = remFac * Tapply;
        // Worst 85% reduced brake force check against worst static imbalance MstatBull
        const netTorque85Bull = torque85Bull - MstatBull;
        const canStop85 = netTorque85Bull > 1e-9;
        const decel85 = govStatPair.tPerDecel > 1e-9 ? (netTorque85Bull / govStatPair.tPerDecel) : 0;
        const stopDist85 = canStop85 ? ((vPeak * vPeak) / (2 * decel85)) : Infinity;
        const stopTime85 = canStop85 ? (vPeak / decel85) : Infinity;
        const minStopTorqueBull = MstatBull / remFac;
        const reserveFullDecelTorqueBull = Tapply / remFac;
        return {
          role,
          designDecel: abDesign,
          governingSnowPair: govPair.pairId,
          MdynBull: Mdyn,
          MdynBullKnm: Mdyn / 1000,
          controlled: {
            torqueBull: Tapply,
            torqueBullKnm: Tapply / 1000,
            decelDown: decelDownCtrl,
            stopDist: (vPeak * vPeak) / (2 * abDesign),
            stopTime: vPeak / abDesign
          },
          unregulated: {
            decelDown: decelDownCtrl,
            decelUp: decelUpUnreg,
            exceedsMaxCap: decelUpUnreg > DESIGN_STD.ACCEL.EMERG_MAX + 1e-12,
            exceedsTsgWarn: decelUpUnreg > DESIGN_STD.ACCEL.EMERG_TSG_WARN + 1e-12
          },
          capacity: {
            minRequiredBull: Tcap,
            minRequiredBullKnm: Tcap / 1000,
            staticHoldBull: TbrakeHoldCapBull,
            staticHoldBullKnm: TbrakeHoldCapBull / 1000,
            governingBasis: TbrakeHoldCapBull > Tapply + 1e-9 ? 'staticHold' : 'dynamicStopping',
            capacityExceedsApplied: Tcap > Tapply + 1e-9
          },
          highSpeedShaftAllowed: hsAllowed,
          highSpeedShaft: {
            appliedWithLoss: Ths,
            appliedNoLoss: ThsNoLoss,
            capacityWithLoss: TcapHs,
            capacityNoLoss: TcapHsNoLoss,
            referenceOnly: !hsAllowed
          },
          gbReducedForce: {
            activeInMode: isGbMode,
            reductionFactor: BR.GB_FORCE_REDUCTION,
            remainingFactor: remFac,
            clause: BR.GB_REDUCED_CLAUSE,
            torque85Bull,
            torque85BullKnm: torque85Bull / 1000,
            netTorque85Bull,
            netTorque85BullKnm: netTorque85Bull / 1000,
            minStopTorqueBull,
            minStopTorqueBullKnm: minStopTorqueBull / 1000,
            reserveFullDecelTorqueBull,
            reserveFullDecelTorqueBullKnm: reserveFullDecelTorqueBull / 1000,
            canStop: canStop85,
            decel85,
            stopDist85,
            stopTime85
          }
        };
      };

      const braking = {
        staticHold: {
          MstatBull,
          MstatBullKnm: MstatBull / 1000,
          governingSnowPair: govStatPair.pairId,
          designFactorSb: s.Sb,
          isStandardMandate: false,
          appliedOnlyToStatic: true,
          capacityBull: TbrakeHoldCapBull,
          capacityBullKnm: TbrakeHoldCapBull / 1000,
          capacityHigh: TbrakeHoldCapHigh,
          capacityHighNoLoss: TbrakeHoldCapHighNoLoss,
          unfavourableClause: BR.EN_UNFAVOURABLE_CLAUSE,
          holdClause: BR.EN_HOLD_DECEL_CLAUSE,
          railBrake15NoteClause: BR.GB_RAIL_BRAKE_15_CLAUSE
        },
        gearboxPowerFlow: {
          GR,
          etaRev,
          powerFlowDirection: 'bullwheelToHighSpeed',
          formulaWithLoss: 'T_hs = T_bull · η / GR',
          formulaNoLoss: 'T_hs,0 = T_bull / GR',
          revEtaEqualsDriveEta: true
        },
        location: {
          independentSystemsMin: 2,
          safetyBrakeDirectOnBullwheel: true,
          highSpeedShaftSufficientForSafety: false,
          serviceBrakeMayUseHighSpeedShaft: true,
          noSimultaneousApplication: true,
          enClause: BR.EN_LOCATION_CLAUSE,
          gbClause: BR.GB_LOCATION_CLAUSE,
          gbNoSimultaneousClause: BR.GB_NO_SIMULTANEOUS_CLAUSE
        },
        serv: buildBrakeChannel('service', s.abServ, govServPair, MdynServ, TbrakeServBull, TbrakeServCapBull, TbrakeServHigh, TbrakeServHighNoLoss, TbrakeServCapHigh, TbrakeServCapHighNoLoss, true),
        emerg: buildBrakeChannel('safety', s.abEmerg, govEmergPair, MdynEmerg, TbrakeEmergBull, TbrakeEmergCapBull, TbrakeEmergHigh, TbrakeEmergHighNoLoss, TbrakeEmergCapHigh, TbrakeEmergCapHighNoLoss, false)
      };

      // Build position-consistent normal, emergency & GB starting tension states with exact Abt boundaries
      const makeState = (id, key, regime, category, caseId, xPos, dir, accDisp, accEval, m1, m2, gbFlag) => {
        const ev = evalTensionAtX(xPos, accEval, m1, m2, dir);
        return {
          id, key, regime, category, caseId, x: xPos, dir, acc: accDisp,
          gbStartInertiaApplied: !!gbFlag, inAbt: ev.inAbt, frUsed: ev.frUsed, ten: ev.ten
        };
      };

      const startFwdXs = accEntersAbt ? uniqueXs([0, xAbtStart, Math.min(dAcc, xAbtEnd), s.L]) : [0, s.L];
      const startRevXs = accEntersAbt ? uniqueXs([0, Math.max(s.L - dAcc, xAbtStart), xAbtEnd, s.L]) : [0, s.L];
      const cruiseFwdXs = cruiseOverlapsAbt
        ? uniqueXs([0, Math.max(sCruiseStart, xAbtStart), cruiseRepX, Math.min(sCruiseEnd, xAbtEnd), s.L])
        : uniqueXs([0, cruiseRepX, s.L]);
      const cruiseRevXs = cruiseOverlapsAbt
        ? uniqueXs([0, s.L - Math.min(sCruiseEnd, xAbtEnd), s.L - cruiseRepX, s.L - Math.max(sCruiseStart, xAbtStart), s.L])
        : uniqueXs([0, s.L - cruiseRepX, s.L]);
      const servFwdXs = decEntersAbt ? uniqueXs([0, Math.max(s.L - dDec, xAbtStart), xAbtEnd, s.L]) : [0, s.L];
      const servRevXs = decEntersAbt ? uniqueXs([0, xAbtStart, Math.min(dDec, xAbtEnd), s.L]) : [0, s.L];
      const emergXs = uniqueXs([0, xAbtStart, xAbtEnd, s.L]);

      const normStates = [];
      startFwdXs.forEach((xp, i) => {
        const isEnd = Math.abs(xp - s.L) < 1e-9;
        const isStart0 = Math.abs(xp) < 1e-9;
        const id = isStart0 ? 'startFwdA' : (isEnd ? 'startFwdB' : `startFwdAbt${i}`);
        const key = isEnd ? 'startFwdB' : 'start';
        normStates.push(makeState(id, key, 'startFwd', 'normal', null, xp, +1, aStartInertial, aStartInertial, mUp, mDown, isGbMode));
      });
      cruiseFwdXs.forEach((xp, i) => {
        const isRep = Math.abs(xp - cruiseRepX) < 1e-9;
        const id = isRep ? 'cruiseMid' : `cruiseFwd_${i}`;
        const key = isRep ? 'cruise' : 'cruiseFwd';
        normStates.push(makeState(id, key, 'cruiseFwd', 'normal', null, xp, +1, 0, 0, mUp, mDown, false));
      });
      servFwdXs.forEach((xp, i) => {
        normStates.push(makeState(`servFwd_${i}`, 'servBrake', 'servFwd', 'normal', null, xp, +1, -s.abServ, -s.abServ, mUp, mDown, false));
      });
      startRevXs.forEach((xp, i) => {
        normStates.push(makeState(`startRev_${i}`, 'startRev', 'startRev', 'normal', null, xp, -1, aStartInertial, -aStartInertial, mUp, mDown, isGbMode));
      });
      cruiseRevXs.forEach((xp, i) => {
        normStates.push(makeState(`cruiseRev_${i}`, 'cruiseRev', 'cruiseRev', 'normal', null, xp, -1, 0, 0, mUp, mDown, false));
      });
      servRevXs.forEach((xp, i) => {
        normStates.push(makeState(`servRev_${i}`, 'servBrake', 'servRev', 'normal', null, xp, -1, -s.abServ, s.abServ, mUp, mDown, false));
      });

      // Emergency braking regimes per BS EN 12930 §8.1(b), §8.2.1 & GB 19402 §3.6.4.1 (anywhere on line, incl. Abt loop [0.36L, 0.64L])
      // When roof snow is enabled, also evaluate one-sided roof snow across both cars/directions per EN 12930 §7.5.1 & §8.1 (F-17).
      const emergTenA = evalTensionAtX(0, s.abEmerg, mFull, mEmptyWithSnow, -1).ten;
      const emergTenB = evalTensionAtX(s.L, s.abEmerg, mFull, mEmptyWithSnow, -1).ten;
      const emergTagged = [];
      const emergDefs = [
        { key: 'emergDown', caseId: 'asym_up',   dir: -1, accEval: s.abEmerg,  m1: mFull,          m2: mEmptyWithSnow },
        { key: 'emergUp',   caseId: 'asym_down', dir: +1, accEval: -s.abEmerg, m1: mEmptyWithSnow, m2: mFull },
        { key: 'emergSym',  caseId: 'sym_full',  dir: +1, accEval: -s.abEmerg, m1: mFull,          m2: mFull },
        { key: 'emergAsc',  caseId: 'asym_up',   dir: +1, accEval: -s.abEmerg, m1: mFull,          m2: mEmptyWithSnow }
      ];
      if (snowEnabled) {
        emergDefs.push(
          { key: 'emergDownSnow1', caseId: 'asym_up_snow1',   dir: -1, accEval: s.abEmerg,  m1: mFull,       m2: mEmpty },
          { key: 'emergUpSnow2',   caseId: 'asym_down_snow2', dir: +1, accEval: -s.abEmerg, m1: mEmpty,      m2: mFull },
          { key: 'emergAscSnow1',  caseId: 'asym_up_snow1',   dir: +1, accEval: -s.abEmerg, m1: mFull,       m2: mEmpty },
          { key: 'emergSymSnow1',  caseId: 'sym_full_snow1',  dir: +1, accEval: -s.abEmerg, m1: mFull,       m2: mFullNoSnow },
          { key: 'emergSymSnow2',  caseId: 'sym_full_snow2',  dir: -1, accEval: s.abEmerg,  m1: mFullNoSnow, m2: mFull }
        );
      }
      for (const ed of emergDefs) {
        emergXs.forEach((xp, i) => {
          emergTagged.push(makeState(`${ed.key}_${i}`, ed.key, ed.key, 'emerg', ed.caseId, xp, ed.dir, -s.abEmerg, ed.accEval, ed.m1, ed.m2, false));
        });
      }

      // GB 19402 §3.6.3 & §5.3.1: worst-case full-load uphill starting with 1.2x inertial factor & min 0.15 m/s²
      const gbStartTagged = [];
      if (isGbMode) {
        startFwdXs.forEach((xp, i) => {
          gbStartTagged.push(makeState(`gbStartFwd_${i}`, 'gbStartFwd', 'gbStartFwd', 'gbStart', 'asym_up', xp, +1, aStartInertial, aStartInertial, mFull, mEmptyWithSnow, true));
          if (snowEnabled) {
            gbStartTagged.push(makeState(`gbStartFwdSnow1_${i}`, 'gbStartFwd', 'gbStartFwd', 'gbStart', 'asym_up_snow1', xp, +1, aStartInertial, aStartInertial, mFull, mEmpty, true));
          }
        });
        startRevXs.forEach((xp, i) => {
          gbStartTagged.push(makeState(`gbStartRev_${i}`, 'gbStartRev', 'gbStartRev', 'gbStart', 'asym_down', xp, -1, aStartInertial, -aStartInertial, mEmptyWithSnow, mFull, true));
          if (snowEnabled) {
            gbStartTagged.push(makeState(`gbStartRevSnow2_${i}`, 'gbStartRev', 'gbStartRev', 'gbStart', 'asym_down_snow2', xp, -1, aStartInertial, -aStartInertial, mEmpty, mFull, true));
          }
        });
      }
      const allTagged = emergTagged.concat(gbStartTagged, normStates);

      let Tmax = -Infinity;
      let govTmaxItem = allTagged[0];
      let Tmin = Infinity;
      let govTminItem = allTagged[0];
      for (const item of allTagged) {
        const hi = Math.max(item.ten.T1, item.ten.T2);
        const lo = Math.min(item.ten.T1, item.ten.T2);
        if (hi > Tmax + 1e-12) {
          Tmax = hi;
          govTmaxItem = item;
        }
        if (lo < Tmin - 1e-12) {
          Tmin = lo;
          govTminItem = item;
        }
      }
      const govTmaxCaseId = govTmaxItem.caseId;
      const govTminCaseId = govTminItem.caseId;

      // Separate normal vs emergency minimum bullwheel tensions (F-14: BS EN 12930 §8.1(a) vs §8.1(b))
      let TminNorm = Infinity;
      let govTminNormItem = normStates[0];
      for (const st of normStates) {
        const lo = Math.min(st.ten.T1, st.ten.T2);
        if (lo < TminNorm - 1e-12) {
          TminNorm = lo;
          govTminNormItem = st;
        }
      }
      let TminEmerg = Infinity;
      let govTminEmergItem = emergTagged[0];
      for (const item of emergTagged) {
        const lo = Math.min(item.ten.T1, item.ten.T2);
        if (lo < TminEmerg - 1e-12) {
          TminEmerg = lo;
          govTminEmergItem = item;
        }
      }
      const govTminEmergCaseId = govTminEmergItem.caseId;

      // Maximum static rope tension without dynamic effects (BS EN 12930 §7.5.2(d): acc = 0, uniform motion incl. Abt loop)
      const staticMassPairs = [
        { caseId: 'asym_up',   m1: mFull,          m2: mEmptyWithSnow },
        { caseId: 'asym_down', m1: mEmptyWithSnow, m2: mFull },
        { caseId: 'sym_full',  m1: mFull,          m2: mFull },
        { caseId: null,        m1: mUp,            m2: mDown }
      ];
      if (snowEnabled) {
        staticMassPairs.push(
          { caseId: 'asym_up_snow1',   m1: mFull,  m2: mEmpty },
          { caseId: 'asym_down_snow2', m1: mEmpty, m2: mFull }
        );
      }
      let TmaxStat = -Infinity;
      let govTmaxStatCaseId = null;
      const staticXs = uniqueXs([0, xAbtStart, s.L * 0.5, xAbtEnd, s.L]);
      for (const mp of staticMassPairs) {
        for (const dir of [+1, -1]) {
          for (const xPos of staticXs) {
            const stTen = getTensionsAt(xPos, 0, mp.m1, mp.m2, getAbtFr(xPos / s.L), dir);
            const hi = Math.max(stTen.T1, stTen.T2);
            if (hi > TmaxStat + 1e-12) {
              TmaxStat = hi;
              govTmaxStatCaseId = mp.caseId;
            }
          }
        }
      }

      const slackLim = DESIGN_STD.SLACK_TENSION_KN;
      const slackMuSentinel = DESIGN_STD.SENTINELS.SLACK_MU_ERF;
      const sfCable = Tmax > 0 ? s.mbl / Tmax : DESIGN_STD.SENTINELS.ZERO_TENSION_SF;
      const sfCableStat = TmaxStat > 0 ? s.mbl / TmaxStat : DESIGN_STD.SENTINELS.ZERO_TENSION_SF;
      const hasSlackNorm = TminNorm <= slackLim;
      const hasSlackEmerg = TminEmerg <= slackLim;
      const hasSlack = Tmin <= slackLim;
      const calcPairMu = p => {
        const hi = Math.max(p.T1, p.T2);
        const lo = Math.min(p.T1, p.T2);
        if (lo <= slackLim) return slackMuSentinel;
        const ratio = hi / lo;
        return ratio > 1 ? (1 / wrapRad) * Math.log(ratio) : 0;
      };

      let govNormState = normStates[0];
      let muErfNormRaw = -1;
      let govNormLo = Infinity;
      for (const st of normStates) {
        const muVal = calcPairMu(st.ten);
        const loVal = Math.min(st.ten.T1, st.ten.T2);
        if (muVal > muErfNormRaw + 1e-12 || (Math.abs(muVal - muErfNormRaw) <= 1e-12 && loVal < govNormLo - 1e-12)) {
          muErfNormRaw = muVal;
          govNormState = st;
          govNormLo = loVal;
        }
      }
      const govNormKey = govNormState.regime;
      let govEmergState = emergTagged[0];
      let muErfEmergRaw = -1;
      let govEmergLo = Infinity;
      for (const item of emergTagged) {
        const muVal = calcPairMu(item.ten);
        const loVal = Math.min(item.ten.T1, item.ten.T2);
        if (muVal > muErfEmergRaw + 1e-12 || (Math.abs(muVal - muErfEmergRaw) <= 1e-12 && loVal < govEmergLo - 1e-12)) {
          muErfEmergRaw = muVal;
          govEmergState = item;
          govEmergLo = loVal;
        }
      }
      const govEmergKey = govEmergState.regime;
      const govEmergCaseId = govEmergState.caseId;
      // Each Euler check evaluates strictly its own regime slack (F-14: emergency slack never contaminates normal Euler)
      const muErfNorm = hasSlackNorm ? slackMuSentinel : muErfNormRaw;
      const muErfEmerg = hasSlackEmerg ? slackMuSentinel : muErfEmergRaw;

      const pickStateSummary = st => ({
        id: st.id, key: st.key, regime: st.regime, category: st.category,
        caseId: st.caseId, x: st.x, dir: st.dir, acc: st.acc,
        inAbt: !!st.inAbt, frUsed: st.frUsed !== undefined ? st.frUsed : s.fr
      });

      let tensionRegimes = null;
      let tensionRegimeGoverning = null;
      if (!skipRms) {
        const pickWorst = list => {
          let best = list[0];
          let bestMu = -1;
          let bestLo = Infinity;
          let bestHi = -1;
          for (const item of list) {
            const mVal = calcPairMu(item.ten);
            const hVal = Math.max(item.ten.T1, item.ten.T2);
            const lVal = Math.min(item.ten.T1, item.ten.T2);
            const muHigher = mVal > bestMu + 1e-12;
            const muTied = Math.abs(mVal - bestMu) <= 1e-12;
            const slackLower = muTied && lVal <= slackLim && lVal < bestLo - 1e-12;
            const hiHigher = muTied && lVal > slackLim && hVal > bestHi + 1e-12;
            if (muHigher || slackLower || hiHigher) {
              best = item;
              bestMu = mVal;
              bestLo = lVal;
              bestHi = hVal;
            }
          }
          return best;
        };
        const buildRegimeRow = st => {
          const tHi = Math.max(st.ten.T1, st.ten.T2);
          const tLo = Math.min(st.ten.T1, st.ten.T2);
          const isSlack = tLo <= slackLim;
          const ratio = isSlack ? Infinity : (tHi / tLo);
          const muErf = isSlack ? slackMuSentinel : (ratio > 1 ? (1 / wrapRad) * Math.log(ratio) : 0);
          const sf = tHi > 0 ? (s.mbl / tHi) : null;
          return {
            id: st.id,
            key: st.key,
            regime: st.regime,
            category: st.category,
            caseId: st.caseId,
            x: st.x,
            acc: st.acc,
            dir: st.dir,
            T1: st.ten.T1,
            T2: st.ten.T2,
            tHi,
            tLo,
            isSlack,
            ratio,
            muErf,
            sf,
            gbStartInertiaApplied: !!st.gbStartInertiaApplied,
            inAbt: !!st.inAbt,
            frUsed: st.frUsed !== undefined ? st.frUsed : s.fr,
            governingRoles: [],
            governsTmax: false,
            governsTmin: false,
            governsMuErfNorm: false,
            governsMuErfEmerg: false,
            governing: false
          };
        };

        const worstFwdStart = pickWorst(normStates.filter(st => st.regime === 'startFwd'));
        const repCruise = normStates.find(st => st.id === 'cruiseMid') || pickWorst(normStates.filter(st => st.regime === 'cruiseFwd'));
        const worstServBrake = pickWorst(normStates.filter(st => st.regime === 'servFwd' || st.regime === 'servRev'));
        const worstRevStart = pickWorst(normStates.filter(st => st.regime === 'startRev'));
        const worstEmergDown = pickWorst(emergTagged.filter(st => st.regime === 'emergDown'));
        const worstEmergUp = pickWorst(emergTagged.filter(st => st.regime === 'emergUp'));
        const worstEmergSym = pickWorst(emergTagged.filter(st => st.regime === 'emergSym'));
        const worstEmergAsc = pickWorst(emergTagged.filter(st => st.regime === 'emergAsc'));

        tensionRegimes = [
          buildRegimeRow(worstFwdStart),   // start (governing forward start; includes Abt when accEntersAbt)
          buildRegimeRow(repCruise),       // cruise (representative cruise; includes Abt when cruiseOverlapsAbt)
          buildRegimeRow(worstServBrake),  // servBrake (worst of Fwd/Rev)
          buildRegimeRow(worstRevStart),   // startRev (worst reverse start)
          buildRegimeRow(worstEmergDown),  // emergDown (n/0 downhill)
          buildRegimeRow(worstEmergUp),    // emergUp (0/n downhill)
          buildRegimeRow(worstEmergSym),   // emergSym (n/n gentle-slope critical)
          buildRegimeRow(worstEmergAsc)    // emergAsc (n/0 ascending brake)
        ];

        // Guarantee every governing state (T_max, T_min, mu_erf,norm, mu_erf,emg) is explicitly present & badged (F-16)
        const ensureGoverningRow = (targetState, restrictCategory) => {
          let match = tensionRegimes.find(rg => rg.id === targetState.id);
          if (!match) {
            match = tensionRegimes.find(rg =>
              (!restrictCategory || rg.category === restrictCategory)
              && Math.abs(rg.T1 - targetState.ten.T1) < 1e-12
              && Math.abs(rg.T2 - targetState.ten.T2) < 1e-12
              && rg.dir === targetState.dir
              && Math.abs(rg.acc - targetState.acc) < 1e-12
            );
          }
          if (!match) {
            match = buildRegimeRow(targetState);
            tensionRegimes.push(match);
          }
          return match;
        };

        const rowGovTmax = ensureGoverningRow(govTmaxItem, null);
        const rowGovTmin = ensureGoverningRow(govTminItem, null);
        const rowGovNorm = ensureGoverningRow(govNormState, 'normal');
        const rowGovEmerg = ensureGoverningRow(govEmergState, 'emerg');

        rowGovTmax.governsTmax = true;
        rowGovTmax.governingRoles.push('Tmax');
        rowGovTmin.governsTmin = true;
        rowGovTmin.governingRoles.push('Tmin');
        rowGovNorm.governsMuErfNorm = true;
        rowGovNorm.governingRoles.push('muErfNorm');
        rowGovEmerg.governsMuErfEmerg = true;
        rowGovEmerg.governingRoles.push('muErfEmerg');

        for (const rg of tensionRegimes) {
          rg.governing = rg.governingRoles.length > 0;
        }

        tensionRegimeGoverning = {
          Tmax: { id: rowGovTmax.id, key: rowGovTmax.key, regime: rowGovTmax.regime, value: Tmax },
          Tmin: { id: rowGovTmin.id, key: rowGovTmin.key, regime: rowGovTmin.regime, value: Tmin },
          muErfNorm: { id: rowGovNorm.id, key: rowGovNorm.key, regime: rowGovNorm.regime, value: muErfNorm, isSlack: hasSlackNorm },
          muErfEmerg: { id: rowGovEmerg.id, key: rowGovEmerg.key, regime: rowGovEmerg.regime, value: muErfEmerg, isSlack: hasSlackEmerg }
        };
      }

      // Car-end (running gear / carrier truck) haul-rope tension & track-brake trip threshold model
      // BS EN 13796-1:2017 §10.1(a) prose formulated as project design decision: max(5.0 kN, 0.5*q_eff*g*H);
      // sensitivity to alternative empty-car slope formula max(5.0 kN, 0.5*m_empty*g*sin(alpha)) is exposed explicitly.
      // GB 19402-2012 §8.6.2: max(5.0 kN, 0.5*T_max,car at running gear); §4.2.4: drive brake 1.50 m/s² must not actuate rail brake.
      const TtripENAltRopeRaw = (DESIGN_STD.TTRIP.EN_ALT_ROPE_FACTOR * qEff * G * s.H) / 1000;
      const TtripEN = Math.max(DESIGN_STD.TTRIP.EN_MIN_KN, TtripENAltRopeRaw);

      const carMaxMassPairs = [
        [mFull, mEmptyWithSnow],
        [mEmptyWithSnow, mFull],
        [mFull, mFull],
        [mUp, mDown]
      ];
      if (snowEnabled) {
        carMaxMassPairs.push([mFull, mEmpty], [mEmpty, mFull]);
      }
      const carMaxRegimes = [
        { dir: +1, acc: aStartInertial, xs: startFwdXs },
        { dir: +1, acc: 0,              xs: cruiseFwdXs },
        { dir: +1, acc: -s.abServ,      xs: servFwdXs },
        { dir: +1, acc: -s.abEmerg,     xs: emergXs },
        { dir: -1, acc: -aStartInertial, xs: startRevXs },
        { dir: -1, acc: 0,              xs: cruiseRevXs },
        { dir: -1, acc: s.abServ,       xs: servRevXs },
        { dir: -1, acc: s.abEmerg,      xs: emergXs }
      ];
      let TmaxCar = -Infinity;
      for (const [mc1, mc2] of carMaxMassPairs) {
        for (const rg of carMaxRegimes) {
          for (const xPos of rg.xs) {
            const ct = getCarTensionsAt(xPos, rg.acc, mc1, mc2, getAbtFr(xPos / s.L), rg.dir);
            if (ct.Tcar1 > TmaxCar) TmaxCar = ct.Tcar1;
            if (ct.Tcar2 > TmaxCar) TmaxCar = ct.Tcar2;
          }
        }
      }
      const TtripGB = Math.max(DESIGN_STD.TTRIP.EN_MIN_KN, DESIGN_STD.TTRIP.GB_TMAX_FACTOR * TmaxCar);
      const Ttrip = s.stdMode === 'EN_GB' ? Math.max(TtripEN, TtripGB) : TtripEN;

      const gbDecel = DESIGN_STD.TTRIP.GB_BRAKE_DECEL;
      const carRegimeDefs = [
        { regime: 'startFwd',     category: 'normal', dir: +1, acc: aStartInertial,  xs: startFwdXs },
        { regime: 'cruiseFwd',    category: 'normal', dir: +1, acc: 0,               xs: cruiseFwdXs },
        { regime: 'servFwd',      category: 'normal', dir: +1, acc: -s.abServ,       xs: servFwdXs },
        { regime: 'startRev',     category: 'normal', dir: -1, acc: -aStartInertial, xs: startRevXs },
        { regime: 'cruiseRev',    category: 'normal', dir: -1, acc: 0,               xs: cruiseRevXs },
        { regime: 'servRev',      category: 'normal', dir: -1, acc: s.abServ,        xs: servRevXs },
        { regime: 'emergFwd',     category: 'emerg',  dir: +1, acc: -s.abEmerg,      xs: emergXs },
        { regime: 'emergRev',     category: 'emerg',  dir: -1, acc: s.abEmerg,       xs: emergXs },
        { regime: 'gbBrake15Fwd', category: 'gb15',   dir: +1, acc: -gbDecel,        xs: emergXs },
        { regime: 'gbBrake15Rev', category: 'gb15',   dir: -1, acc: gbDecel,         xs: emergXs }
      ];
      let normalMin = null;
      let emergMin = null;
      let gb15Min = null;
      const updateMinRec = (cur, cand) => (!cur || cand.tension < cur.tension - 1e-12) ? cand : cur;
      const classifyCarPos = (xp, isCar1) => {
        if (isCar1) {
          if (xp <= 1e-9) return 'lower';
          if (xp >= s.L - 1e-9) return 'upper';
          return isInAbtX(xp) ? 'abt' : 'line';
        }
        if (xp >= s.L - 1e-9) return 'lower';
        if (xp <= 1e-9) return 'upper';
        return isInAbtX(xp) ? 'abt' : 'line';
      };
      for (const rd of carRegimeDefs) {
        for (const xPos of rd.xs) {
          const ct = getCarTensionsAt(xPos, rd.acc, mUp, mDown, getAbtFr(xPos / s.L), rd.dir);
          const rec1 = {
            tension: ct.Tcar1, car: 1, dir: rd.dir, regime: rd.regime, category: rd.category,
            x: xPos, carPosition: classifyCarPos(xPos, true), acc: rd.acc, carMass: mUp, inAbt: isInAbtX(xPos)
          };
          const rec2 = {
            tension: ct.Tcar2, car: 2, dir: rd.dir, regime: rd.regime, category: rd.category,
            x: xPos, carPosition: classifyCarPos(xPos, false), acc: rd.acc, carMass: mDown, inAbt: isInAbtX(xPos)
          };
          if (rd.category === 'normal') {
            normalMin = updateMinRec(normalMin, rec1);
            normalMin = updateMinRec(normalMin, rec2);
          } else if (rd.category === 'emerg') {
            emergMin = updateMinRec(emergMin, rec1);
            emergMin = updateMinRec(emergMin, rec2);
          } else {
            gb15Min = updateMinRec(gb15Min, rec1);
            gb15Min = updateMinRec(gb15Min, rec2);
          }
        }
      }
      let tbGov = normalMin;
      if (emergMin.tension < tbGov.tension - 1e-12) tbGov = emergMin;
      if (isGbMode && gb15Min.tension < tbGov.tension - 1e-12) tbGov = gb15Min;

      const TminCar = tbGov.tension;
      const hasCarSlack = TminCar <= slackLim;
      const warnMargin = DESIGN_STD.TTRIP.WARN_MARGIN;
      const evalTripStatus = (tVal, tripVal) => (
        (tVal > slackLim && tVal > tripVal * warnMargin)
          ? 'pass'
          : ((tVal > slackLim && tVal > tripVal) ? 'warn' : 'fail')
      );
      const enSelectedStatus = evalTripStatus(TminCar, TtripEN);
      const enAltCarStatus = evalTripStatus(TminCar, TtripENAltCar);
      const trackBrake = {
        governing: tbGov,
        normalMin,
        emergMin,
        gb15Min,
        TminCar,
        TmaxCar,
        hasCarSlack,
        Ttrip,
        TtripEN,
        TtripENAltRopeRaw,
        TtripENAltCar,
        TtripGB,
        warnMargin,
        gb15Check: {
          decel: gbDecel,
          active: isGbMode,
          minTension: gb15Min.tension,
          car: gb15Min.car,
          dir: gb15Min.dir,
          x: gb15Min.x,
          carPosition: gb15Min.carPosition,
          regime: gb15Min.regime,
          aboveTrip: !hasCarSlack && gb15Min.tension > Ttrip,
          status: evalTripStatus(gb15Min.tension, Ttrip)
        },
        enSensitivity: {
          selectedFormula: 'max(5.0 kN, 0.5·q_eff·g·H)',
          selectedValue: TtripEN,
          selectedStatus: enSelectedStatus,
          altCarFormula: 'max(5.0 kN, 0.5·m_empty·g·sinα)',
          altCarValue: TtripENAltCar,
          altCarStatus: enAltCarStatus,
          deltaKn: TtripEN - TtripENAltCar,
          verdictDiffers: enAltCarStatus !== enSelectedStatus
        }
      };

      function getInstantTelemetryAt(xPos, dirSign, brakingOpt) {
        const dir = dirSign === undefined ? 1 : (dirSign >= 0 ? 1 : -1);
        const xClamped = Math.max(0, Math.min(s.L, xPos));
        const frac = s.L > 0 ? (xClamped / s.L) : 0;
        const inAbt = isInAbtFrac(frac);
        const frLocal = getAbtFr(frac);
        const isBraking = !!(brakingOpt && brakingOpt.active);
        let v, acc, zone;
        let brakeStopDist = 0;
        let brakeStopTime = 0;
        if (isBraking) {
          const bVel = Math.max(0, Number(brakingOpt.vel) || 0);
          const v0 = Math.max(0, Number(brakingOpt.initVel) || 0);
          v = bVel;
          acc = bVel > 1e-6 ? (-s.abEmerg * dir) : 0;
          zone = bVel <= 1e-6 ? 'stopped' : 'emergBrake';
          brakeStopDist = (v0 * v0) / (2 * s.abEmerg);
          brakeStopTime = v0 / s.abEmerg;
        } else {
          const kin = getKinematicsAt(xClamped, dir);
          v = kin.v;
          acc = kin.acc;
          zone = kin.zone;
        }
        const accForce = (!isBraking && zone === 'acc') ? (aStartInertial * dir) : acc;
        const ten = getTensionsAt(xClamped, accForce, mUp, mDown, frLocal, dir);
        const carTen = getCarTensionsAt(xClamped, accForce, mUp, mDown, frLocal, dir);
        const FuKn = (ten.T1 - ten.T2) + (mEqRot * accForce) / 1000;
        const vSigned = dir * v;
        const PmechKw = FuKn * vSigned;
        const PinstKw = calcElecPowerKw(PmechKw);
        return {
          x: xClamped, frac, inAbt, frLocal, dir, v, vSigned, acc, zone,
          T1: ten.T1, T2: ten.T2, Tcar1: carTen.Tcar1, Tcar2: carTen.Tcar2,
          FuKn, PmechKw, PinstKw,
          isRegenerative: PmechKw < -1e-6,
          brakeStopDist, brakeStopTime
        };
      }

      let profile = null;
      let profileRev = null;
      if (buildProfile) {
        let xGrid = xSorted;
        const extraXs = [];
        for (const px of [peakFwdDrive.x, peakRevDrive.x]) {
          if (px > 1e-6 && px < s.L - 1e-6 && !xGrid.some(v => Math.abs(v - px) < 1e-5)) {
            extraXs.push(px);
          }
        }
        if (extraXs.length > 0) {
          xGrid = xSorted.concat(extraXs).sort((a, b) => a - b);
        }
        const mapProfilePoint = dirSign => x => {
          const tel = getInstantTelemetryAt(x, dirSign);
          return { frac: tel.frac, x: tel.x, T1: tel.T1, T2: tel.T2, Tcar1: tel.Tcar1, Tcar2: tel.Tcar2, v: tel.v, P: tel.PinstKw, zone: tel.zone };
        };
        profile = xGrid.map(mapProfilePoint(+1));
        profileRev = xGrid.map(mapProfilePoint(-1));
      }

      return {
        qEff, windFactor, mLinActive, mLinWorst, mEffActive,
        Fw, FwKn: Fw / 1000, Mot, MotKnm: Mot / 1000, Sot,
        startTen, cruiseTen, emergTenA, emergTenB, FuStart, FuNom,
        Pmech, PshaftNom, Pmotor, Prms, Ppeak, reqIEC, motorIEC, motorOutOfRange,
        motorTorqueNom, motorTorqueShaft, motorTorquePeak, motorTorqueStart, motorTorqueIecRated,
        driveGoverningDir, driveEnvelope, motorSelection, driveTorque,
        MstatBull, MstatBullKnm: MstatBull / 1000,
        MdynServ, MdynServKnm: MdynServ / 1000,
        MdynEmerg, MdynEmergKnm: MdynEmerg / 1000,
        TbrakeServBull, TbrakeServBullKnm: TbrakeServBull / 1000,
        TbrakeEmergBull, TbrakeEmergBullKnm: TbrakeEmergBull / 1000,
        TbrakeHoldCapBull, TbrakeHoldCapBullKnm: TbrakeHoldCapBull / 1000,
        TbrakeServCapBull, TbrakeServCapBullKnm: TbrakeServCapBull / 1000,
        TbrakeEmergCapBull, TbrakeEmergCapBullKnm: TbrakeEmergCapBull / 1000,
        TbrakeServHigh, TbrakeServHighNoLoss, TbrakeEmergHigh, TbrakeEmergHighNoLoss,
        braking,
        Tmax, TmaxStat, Tmin, TminNorm, TminEmerg, TminCar, TmaxCar, sfCable, sfCableStat,
        hasSlack, hasSlackNorm, hasSlackEmerg, hasCarSlack,
        muErfNorm, govNormKey, govNormState: pickStateSummary(govNormState),
        muErfEmerg, govEmergKey, govEmergState: pickStateSummary(govEmergState),
        govTmaxState: pickStateSummary(govTmaxItem), govTminState: pickStateSummary(govTminItem),
        tensionRegimes, tensionRegimeGoverning,
        Ttrip, TtripEN, TtripENAltCar, TtripGB, trackBrake,
        govTmaxCaseId, govTmaxStatCaseId, govTminCaseId, govTminEmergCaseId, govEmergCaseId,
        getTensionsAt, getCarTensionsAt, getInstantTelemetryAt, profile, profileRev
      };
    }

    let wIceNm = 0;
    let qIceKgM = 0;
    let activeSt, windSt, tensionSt, spliceSt, minTenSt, minNormTenSt, minEmergTenSt, trackBrakeSt, eulerNormSt, eulerEmergSt, motorSt, brakeSt;
    let spliceGovCombo = 'BASE';
    let envCombos;

    const iceLoadClause = ENV_STD.ICE_LOAD_CLAUSE;
    const iceComboClause = ENV_STD.ICE_COMBO_CLAUSE;
    const iceRefClause = `${iceLoadClause} & ${iceComboClause}`;
    const ropeClass = lightMode
      ? {
          core: s.ropeCore === 'IWRC' ? 'IWRC' : 'FC',
          source: null,
          inStdTable: false,
          ref: '',
          badgeRef: (s.ropeCore === 'IWRC' ? ROPE_STD.IWRC : ROPE_STD.FC).badgeRef,
          sourceDocStatus: (s.ropeCore === 'IWRC' ? ROPE_STD.IWRC : ROPE_STD.FC).sourceDocStatus,
          verifiedWithFullStandard: false,
          verificationStatus: null,
          requiresManufacturerCert: true,
          catalogKey: 'custom',
          K: (s.ropeCore === 'IWRC' ? ROPE_STD.IWRC : ROPE_STD.FC).K,
          W: (s.ropeCore === 'IWRC' ? ROPE_STD.IWRC : ROPE_STD.FC).W,
          gradeRr: ROPE_STD.GRADE_RR
        }
      : classifyRopeProps(s.d, s.mbl, s.q, s.ropeCore);
    const ropeCorePolicy = evaluateRopeCorePolicy(s, ropeClass);

    if (!iceEnabled) {
      const base = solveSingleState(s.q, 1.0, !lightMode, lightMode);
      activeSt = windSt = tensionSt = spliceSt = minTenSt = minNormTenSt = minEmergTenSt = trackBrakeSt = eulerNormSt = eulerEmergSt = motorSt = brakeSt = base;
      spliceGovCombo = 'BASE';
      envCombos = {
        active: false,
        clause: iceComboClause,
        iceLoadClause,
        iceRefClause,
        combo1: null,
        combo2: null,
        governing: { wind: 'BASE', tension: 'BASE', minTension: 'BASE', eulerNorm: 'BASE', eulerEmerg: 'BASE', motor: 'BASE', brake: 'BASE' }
      };
    } else {
      // Evaluate BS EN 12930 §7.2.4(a)(1) and §7.2.4(a)(2) strictly separately — NEVER 100% wind + 100% ice
      const ice = computeRopeIceLoad(s.d);
      wIceNm = ice.wIceNm;
      qIceKgM = ice.qIceKgM;
      const c1 = solveSingleState(s.q + ENV_STD.COMBO_1.iceFactor * qIceKgM, ENV_STD.COMBO_1.windFactor, !lightMode, lightMode);
      const c2 = solveSingleState(s.q + ENV_STD.COMBO_2.iceFactor * qIceKgM, ENV_STD.COMBO_2.windFactor, !lightMode, lightMode);

      const pickCombo = (c2Worse) => (c2Worse ? { id: 'C2', st: c2 } : { id: 'C1', st: c1 });
      const gWind = pickCombo(c2.Sot < c1.Sot - 1e-9);
      const gTension = pickCombo(c2.Tmax >= c1.Tmax - 1e-9);
      const gSplice = pickCombo(c2.sfCableStat > c1.sfCableStat + 1e-9);
      const c1BullMin = c1.hasSlack ? -1e9 : c1.Tmin;
      const c2BullMin = c2.hasSlack ? -1e9 : c2.Tmin;
      const gBullMin = pickCombo(c2BullMin < c1BullMin - 1e-9);
      const c1NormMin = c1.hasSlackNorm ? -1e9 : c1.TminNorm;
      const c2NormMin = c2.hasSlackNorm ? -1e9 : c2.TminNorm;
      const gBullMinNorm = pickCombo(c2NormMin < c1NormMin - 1e-9);
      const c1EmergMin = c1.hasSlackEmerg ? -1e9 : c1.TminEmerg;
      const c2EmergMin = c2.hasSlackEmerg ? -1e9 : c2.TminEmerg;
      const gBullMinEmerg = pickCombo(c2EmergMin < c1EmergMin - 1e-9);
      const c1CarMargin = c1.hasCarSlack ? -1e9 : (c1.TminCar - c1.Ttrip);
      const c2CarMargin = c2.hasCarSlack ? -1e9 : (c2.TminCar - c2.Ttrip);
      const gMinTen = pickCombo(c2CarMargin < c1CarMargin - 1e-9);
      const gEulerNorm = pickCombo((c2.hasSlackNorm && !c1.hasSlackNorm) || (!c1.hasSlackNorm && c2.muErfNorm > c1.muErfNorm + 1e-9));
      const gEulerEmerg = pickCombo((c2.hasSlackEmerg && !c1.hasSlackEmerg) || (!c1.hasSlackEmerg && c2.muErfEmerg > c1.muErfEmerg + 1e-9));
      const gMotor = pickCombo(c2.reqIEC >= c1.reqIEC - 1e-9);
      const gBrake = pickCombo(c2.TbrakeEmergBull >= c1.TbrakeEmergBull - 1e-9);

      windSt = gWind.st;
      tensionSt = gTension.st;
      spliceSt = gSplice.st;
      spliceGovCombo = gSplice.id;
      minTenSt = gBullMin.st;
      minNormTenSt = gBullMinNorm.st;
      minEmergTenSt = gBullMinEmerg.st;
      trackBrakeSt = gMinTen.st;
      eulerNormSt = gEulerNorm.st;
      eulerEmergSt = gEulerEmerg.st;
      motorSt = gMotor.st;
      brakeSt = gBrake.st;
      activeSt = gTension.st;

      const summarizeCombo = (def, st) => ({
        id: def.id, clause: def.clause,
        windFactor: def.windFactor, iceFactor: def.iceFactor,
        windPct: Math.round(def.windFactor * 100),
        icePct: Math.round(def.iceFactor * 100),
        qEff: st.qEff, Fw: st.Fw, Mot: st.Mot, Sot: st.Sot,
        Tmax: st.Tmax, TmaxStat: st.TmaxStat, Tmin: st.Tmin, TminNorm: st.TminNorm, TminEmerg: st.TminEmerg,
        hasSlack: st.hasSlack, hasSlackNorm: st.hasSlackNorm, hasSlackEmerg: st.hasSlackEmerg,
        TminCar: st.TminCar, Ttrip: st.Ttrip,
        sfCable: st.sfCable, sfCableStat: st.sfCableStat,
        muErfNorm: st.muErfNorm, muErfEmerg: st.muErfEmerg,
        Pmotor: st.Pmotor, Prms: st.Prms, Ppeak: st.Ppeak, reqIEC: st.reqIEC, motorIEC: st.motorIEC,
        driveGoverningDir: st.driveGoverningDir,
        TbrakeEmergBull: st.TbrakeEmergBull
      });
      envCombos = {
        active: true,
        clause: iceComboClause,
        iceLoadClause,
        iceRefClause,
        combo1: summarizeCombo(ENV_STD.COMBO_1, c1),
        combo2: summarizeCombo(ENV_STD.COMBO_2, c2),
        governing: {
          wind: gWind.id,
          tension: gTension.id,
          minTension: gMinTen.id,
          eulerNorm: gEulerNorm.id,
          eulerEmerg: gEulerEmerg.id,
          motor: gMotor.id,
          brake: gBrake.id
        }
      };
    }

    const physicalConsistency = evaluatePhysicalConsistencyModel(s);

    return {
      sinA, cosA, alphaDeg, gradePct, horizL, DbullM,
      physicalConsistency,
      maxPax, mFull, mEmpty, mEmptyWithSnow, mUp, mDown,
      mLinActive: activeSt.mLinActive, mLinWorst: activeSt.mLinWorst, mEqRot, mEffActive: activeSt.mEffActive,
      cf, Fw: windSt.Fw, FwKn: windSt.FwKn, FwBase, FwBaseKn, Mrest, MrestKnm, Mot: windSt.Mot, MotKnm: windSt.MotKnm, Sot: windSt.Sot,
      stationWindShelter, isStationSheltered,
      FwOosEn, FwOosEnKn, MotOosEn, MotOosEnKnm, SotOosEn,
      FwOosGb, FwOosGbKn, MotOosGb, MotOosGbKnm, SotOosGb,
      FwOosGov, FwOosGovKn, MotOosGov, MotOosGovKnm, SotOosGov,
      outOfServiceOverturning,
      trackGauge, windHeight, qBase: s.q, ropeCore: ropeClass.core, ropeSource: ropeClass.source, ropeSourceRef: ropeClass.ref, ropeCatalogKey: ropeClass.catalogKey, ropeProvenance: ropeClass, ropeCorePolicy, iceEnabled, wIceNm, qIceKgM, iceLoadClause, iceComboClause, iceRefClause, snowEnabled, roofArea, mSnow, wSnowN, wSnowKn, envCombos,
      startTen: activeSt.startTen, cruiseTen: activeSt.cruiseTen, emergTenA: activeSt.emergTenA, emergTenB: activeSt.emergTenB,
      tensionRegimes: activeSt.tensionRegimes,
      tensionRegimeGoverning: activeSt.tensionRegimeGoverning,
      tensionRegimesComboId: envCombos.active ? envCombos.governing.tension : 'BASE',
      FuStart: motorSt.FuStart, FuNom: motorSt.FuNom,
      Pmech: motorSt.Pmech, PshaftNom: motorSt.PshaftNom, Pmotor: motorSt.Pmotor, Prms: motorSt.Prms, Ppeak: motorSt.Ppeak,
      reqIEC: motorSt.reqIEC, motorIEC: motorSt.motorIEC, motorOutOfRange: motorSt.motorOutOfRange,
      driveGoverningDir: motorSt.driveGoverningDir, driveEnvelope: motorSt.driveEnvelope,
      motorSelection: motorSt.motorSelection, driveTorque: motorSt.driveTorque,
      Nbull, NbullNominal, GR,
      motorTorqueNom: motorSt.motorTorqueNom, motorTorqueShaft: motorSt.motorTorqueShaft,
      motorTorquePeak: motorSt.motorTorquePeak, motorTorqueStart: motorSt.motorTorqueStart,
      motorTorqueIecRated: motorSt.motorTorqueIecRated,
      snowPattern, mSnow1, mSnow2,
      MstatBull: brakeSt.MstatBull, MstatBullKnm: brakeSt.MstatBullKnm,
      MdynServ: brakeSt.MdynServ, MdynServKnm: brakeSt.MdynServKnm,
      MdynEmerg: brakeSt.MdynEmerg, MdynEmergKnm: brakeSt.MdynEmergKnm,
      TbrakeServBull: brakeSt.TbrakeServBull, TbrakeServBullKnm: brakeSt.TbrakeServBullKnm,
      TbrakeEmergBull: brakeSt.TbrakeEmergBull, TbrakeEmergBullKnm: brakeSt.TbrakeEmergBullKnm,
      TbrakeHoldCapBull: brakeSt.TbrakeHoldCapBull, TbrakeHoldCapBullKnm: brakeSt.TbrakeHoldCapBullKnm,
      TbrakeServCapBull: brakeSt.TbrakeServCapBull, TbrakeServCapBullKnm: brakeSt.TbrakeServCapBullKnm,
      TbrakeEmergCapBull: brakeSt.TbrakeEmergCapBull, TbrakeEmergCapBullKnm: brakeSt.TbrakeEmergCapBullKnm,
      TbrakeServHigh: brakeSt.TbrakeServHigh, TbrakeServHighNm: brakeSt.TbrakeServHigh, TbrakeServHighNoLoss: brakeSt.TbrakeServHighNoLoss,
      TbrakeEmergHigh: brakeSt.TbrakeEmergHigh, TbrakeEmergHighNm: brakeSt.TbrakeEmergHigh, TbrakeEmergHighNoLoss: brakeSt.TbrakeEmergHighNoLoss,
      etaRev, braking: brakeSt.braking,
      stopDistServ, stopDistEmerg, stopTimeServ, stopTimeEmerg,
      Tmax: tensionSt.Tmax, TmaxStat: spliceSt.TmaxStat,
      Tmin: minTenSt.Tmin, TminNorm: minNormTenSt.TminNorm, TminEmerg: minEmergTenSt.TminEmerg,
      TminCar: trackBrakeSt.TminCar, TmaxCar: trackBrakeSt.TmaxCar,
      sfCable: tensionSt.sfCable, sfCableStat: spliceSt.sfCableStat, isSplicedRope,
      sfBelowMin: s.stdMode === 'EN_GB'
        ? (tensionSt.sfCable <= DESIGN_STD.SF_CABLE.GB_STRICT_MIN + 1e-12)
        : (tensionSt.sfCable < DESIGN_STD.SF_CABLE.EN_MIN - 1e-12),
      overSplice: isSplicedRope && (spliceSt.sfCableStat > DESIGN_STD.SF_CABLE.SPLICE_MAX + 1e-12),
      spliceGovCombo, aStartInertial, gbStartInertia, multiGrooveScope,
      hasSlack: minTenSt.hasSlack, hasSlackNorm: minNormTenSt.hasSlackNorm, hasSlackEmerg: minEmergTenSt.hasSlackEmerg, hasCarSlack: trackBrakeSt.hasCarSlack,
      govTmaxCaseId: tensionSt.govTmaxCaseId, govTmaxStatCaseId: spliceSt.govTmaxStatCaseId,
      govTminCaseId: minTenSt.govTminCaseId, govTminEmergCaseId: minEmergTenSt.govTminEmergCaseId, govEmergCaseId: eulerEmergSt.govEmergCaseId,
      govTmaxState: tensionSt.govTmaxState, govTminState: minTenSt.govTminState,
      muErfNorm: eulerNormSt.muErfNorm, govNormKey: eulerNormSt.govNormKey, govNormState: eulerNormSt.govNormState,
      muErfEmerg: eulerEmergSt.muErfEmerg, govEmergKey: eulerEmergSt.govEmergKey, govEmergState: eulerEmergSt.govEmergState,
      muZulNorm, muZulEmerg,
      Ttrip: trackBrakeSt.Ttrip, TtripEN: trackBrakeSt.TtripEN, TtripENAltCar, TtripGB: trackBrakeSt.TtripGB,
      trackBrake: trackBrakeSt.trackBrake, hasReturnSheave, ratioBull, ratioRet,
      dAcc, dDec, vPeak, isTriangular, tAcc, tDec, distCruise, tripTime,
      wheelType, wheelSpec, sheaveBearingType, sheaveBearing, abtLoop, abtZoneOverlap,
      getTensionsAt: activeSt.getTensionsAt, getCarTensionsAt: activeSt.getCarTensionsAt,
      getKinematicsAt, stepKinematics, stepEmergencyBrake,
      getInstantTelemetryAt: activeSt.getInstantTelemetryAt,
      profile: activeSt.profile, profileRev: activeSt.profileRev,
      profiles: { fwd: activeSt.profile, rev: activeSt.profileRev },
      maxIEC: DESIGN_STD.IEC_MAX_KW,
      TtripClause: s.stdMode === 'EN_GB' ? DESIGN_STD.TTRIP.GB_CLAUSE : DESIGN_STD.TTRIP.EN_CLAUSE,
      windClauseFull: ENV_STD.WIND_CLAUSE_FULL,
      snowPressureKnM2: ENV_STD.SNOW_PRESSURE_KN_M2,
      units: RESULT_UNITS,
      sfMinLimitLabel: s.stdMode === 'EN_GB'
        ? `> ${DESIGN_STD.SF_CABLE.GB_STRICT_MIN.toFixed(2)}`
        : `≥ ${DESIGN_STD.SF_CABLE.EN_MIN.toFixed(2)}`,
      sfSpliceLimitLabel: `≤ ${DESIGN_STD.SF_CABLE.SPLICE_MAX.toFixed(1)}`
    };
  }

  // Pure model closed-loop pretension optimizer (F-17):
  // Binary-searches over the FULL Design Envelope (n/0, 0/n, n/n, 0/0 + one-sided roof snow when snowEnabled),
  // NEVER just the active/sym/custom scenario. Enforces Euler non-slip, car-end track-brake margin,
  // dynamic S_t lower limit, AND spliced-rope static ceiling S_t,stat <= 20.0 (EN 12930 §7.5.2(d)),
  // then audits the full Design Envelope at foundT0 to report any remaining non-T0 check failures honestly.
  function findOptimalT0(s) {
    const opt = DESIGN_STD.T0_OPT;
    const SF = DESIGN_STD.SF_CABLE;
    const isStrict = s.stdMode === 'EN_GB';
    const nSteps = Math.floor((opt.MAX_KN - opt.MIN_KN) / opt.STEP_KN);
    const snowAsym = !!s.snowEnabled;
    const envDefs = snowAsym ? DESIGN_ENVELOPE_CASES.concat(DESIGN_ENVELOPE_SNOW_CASES) : DESIGN_ENVELOPE_CASES;
    const caseCodes = envDefs.map(d => d.code);
    const cache = new Map();
    let evalCount = 0;

    const evalAt = idx => {
      if (cache.has(idx)) return cache.get(idx);
      const cand = opt.MIN_KN + idx * opt.STEP_KN;
      evalCount += 1;
      let eulerAndTripOk = true;
      let sfMinOk = true;
      let spliceOk = true;
      let eulerFailed = false;
      let minSfCable = Infinity;
      let maxSfCableStat = -Infinity;
      let lastCheck = null;

      for (const def of envDefs) {
        const paxUp = def.paxUpMode === 'cap' ? s.cap : 0;
        const paxDown = def.paxDownMode === 'cap' ? s.cap : 0;
        const testR = computeFunicular(
          Object.assign({}, s, { ropeLoop: 'closed', T0: cand, loadMode: def.scenarioKey, paxUp, paxDown }),
          { tensionOnly: true, snowPattern: snowAsym ? def.snowPattern : 'none' }
        );
        if (!lastCheck) lastCheck = testR;
        if (testR.sfCable < minSfCable) {
          minSfCable = testR.sfCable;
          lastCheck = testR;
        }
        if (testR.sfCableStat > maxSfCableStat) maxSfCableStat = testR.sfCableStat;

        const caseEulerBad = testR.hasSlack
          || testR.muErfNorm > testR.muZulNorm * opt.EULER_MARGIN
          || testR.muErfEmerg > testR.muZulEmerg * opt.EULER_MARGIN;
        const caseTripBad = testR.hasCarSlack || testR.TminCar < testR.Ttrip * opt.TRIP_MARGIN;
        if (caseEulerBad) eulerFailed = true;
        if (caseEulerBad || caseTripBad) eulerAndTripOk = false;

        const caseSfOk = isStrict
          ? (testR.sfCable > SF.GB_STRICT_MIN + 1e-12)
          : (testR.sfCable >= SF.EN_MIN - 1e-12);
        if (!caseSfOk) sfMinOk = false;
        if (testR.overSplice) spliceOk = false;
      }

      const rec = { cand, lastCheck, eulerAndTripOk, sfMinOk, spliceOk, eulerFailed, minSfCable, maxSfCableStat };
      cache.set(idx, rec);
      return rec;
    };

    const baseMeta = {
      scope: 'designEnvelope',
      caseCodes,
      snowAsymmetricChecked: snowAsym
    };

    // Fast infeasibility exit at MAX_KN (monotone upper bound for Euler & track-brake)
    const maxRec = evalAt(nSteps);
    if (!maxRec.eulerAndTripOk) {
      return Object.assign({}, baseMeta, {
        foundT0: null,
        eulerOnlyT0: null,
        eulerOnlySf: null,
        sfCable: maxRec.minSfCable,
        sfCableStat: maxRec.maxSfCableStat,
        overSplice: !maxRec.spliceOk,
        spliceAdjusted: false,
        infeasibleReason: maxRec.eulerFailed ? 'eulerAtMax' : 'tripAtMax',
        lastCheck: maxRec.lastCheck,
        eulerFailedAtMax: maxRec.eulerFailed,
        allChecksPass: false,
        envelopeSummary: null,
        remainingFailedChecks: [],
        remainingWarnChecks: [],
        evalCount
      });
    }

    // Binary search smallest index in [0..nSteps] satisfying Euler & track-brake trip margin across full Design Envelope
    let lo = 0;
    let hi = nSteps;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (evalAt(mid).eulerAndTripOk) hi = mid;
      else lo = mid + 1;
    }

    const eulerRec = evalAt(lo);
    if (!eulerRec.sfMinOk) {
      return Object.assign({}, baseMeta, {
        foundT0: null,
        eulerOnlyT0: eulerRec.cand,
        eulerOnlySf: eulerRec.minSfCable,
        sfCable: eulerRec.minSfCable,
        sfCableStat: eulerRec.maxSfCableStat,
        overSplice: !eulerRec.spliceOk,
        spliceAdjusted: false,
        infeasibleReason: 'sfBelowMin',
        lastCheck: eulerRec.lastCheck,
        eulerFailedAtMax: false,
        allChecksPass: false,
        envelopeSummary: null,
        remainingFailedChecks: [],
        remainingWarnChecks: [],
        evalCount
      });
    }

    let bestRec = eulerRec;
    let spliceAdjusted = false;
    if (!eulerRec.spliceOk) {
      if (!maxRec.spliceOk) {
        return Object.assign({}, baseMeta, {
          foundT0: null,
          eulerOnlyT0: eulerRec.cand,
          eulerOnlySf: eulerRec.minSfCable,
          sfCable: maxRec.minSfCable,
          sfCableStat: maxRec.maxSfCableStat,
          overSplice: true,
          spliceAdjusted: false,
          infeasibleReason: 'spliceExceededAtMax',
          lastCheck: maxRec.lastCheck,
          eulerFailedAtMax: false,
          allChecksPass: false,
          envelopeSummary: null,
          remainingFailedChecks: [],
          remainingWarnChecks: [],
          evalCount
        });
      }
      // Binary search smallest index in [lo..nSteps] where spliced-rope S_t,stat <= 20.0 holds
      let sLo = lo;
      let sHi = nSteps;
      while (sLo < sHi) {
        const mid = (sLo + sHi) >> 1;
        if (evalAt(mid).spliceOk) sHi = mid;
        else sLo = mid + 1;
      }
      const spliceRec = evalAt(sLo);
      if (!spliceRec.sfMinOk || !spliceRec.eulerAndTripOk) {
        return Object.assign({}, baseMeta, {
          foundT0: null,
          eulerOnlyT0: eulerRec.cand,
          eulerOnlySf: eulerRec.minSfCable,
          spliceOnlyT0: spliceRec.cand,
          sfCable: spliceRec.minSfCable,
          sfCableStat: spliceRec.maxSfCableStat,
          overSplice: false,
          spliceAdjusted: false,
          infeasibleReason: 'spliceVsSfMinConflict',
          lastCheck: spliceRec.lastCheck,
          eulerFailedAtMax: false,
          allChecksPass: false,
          envelopeSummary: null,
          remainingFailedChecks: [],
          remainingWarnChecks: [],
          evalCount
        });
      }
      bestRec = spliceRec;
      spliceAdjusted = spliceRec.cand > eulerRec.cand;
    }

    // Audit the full Design Envelope at foundT0 so UI never misrepresents partial success as "all checks PASS"
    const envAtBest = evaluateDesignEnvelopeModel(Object.assign({}, s, { ropeLoop: 'closed', T0: bestRec.cand }));
    const remainingFailedChecks = envAtBest.checks
      .filter(c => c.status === 'fail')
      .map(c => ({ id: c.id, status: c.status, failReason: (c.metrics && c.metrics.failReason) || null }));
    const remainingWarnChecks = envAtBest.checks
      .filter(c => c.status === 'warn')
      .map(c => ({ id: c.id, status: c.status }));

    return Object.assign({}, baseMeta, {
      foundT0: bestRec.cand,
      eulerOnlyT0: eulerRec.cand,
      eulerOnlySf: eulerRec.minSfCable,
      sfCable: bestRec.minSfCable,
      sfCableStat: bestRec.maxSfCableStat,
      overSplice: !bestRec.spliceOk,
      spliceAdjusted,
      infeasibleReason: null,
      lastCheck: bestRec.lastCheck,
      eulerFailedAtMax: false,
      allChecksPass: envAtBest.summary.overallState === 'pass',
      envelopeSummary: envAtBest.summary,
      remainingFailedChecks,
      remainingWarnChecks,
      evalCount
    });
  }


  // Pure model standards evaluation: returns structured numeric/boolean/status records (ZERO HTML, ZERO language)
  function evaluateChecksModel(s, r) {
    const strict = s.stdMode === 'EN_GB';
    const checks = [];
    const getGovCombo = cid => {
      if (!r.iceEnabled || !r.envCombos || !r.envCombos.active || !cid || cid === 'BASE') return null;
      const cm = cid === r.envCombos.combo1.id ? r.envCombos.combo1 : r.envCombos.combo2;
      return { id: cm.id, clause: cm.clause, windPct: cm.windPct, icePct: cm.icePct };
    };

    const buildClauseMeta = (checkId, opts) => {
      const clauseParts = resolveCheckClauseParts(checkId, strict, opts);
      return {
        clause: composeClauseFromParts(clauseParts),
        clauseParts,
        refIds: extractRefIdsFromParts(clauseParts)
      };
    };

    // CHK-01: D_bull / d (BS EN 12927:2019 §8.3 Table 6 & GB 19402-2012 §4.2.5.1 Table 3: haulage rope >= 80)
    const SR = DESIGN_STD.SHEAVE_RATIO;
    const bullStatus = r.ratioBull >= SR.BULL_STD - 1e-12 ? 'pass' : 'fail';
    const chk01ClauseMeta = buildClauseMeta('CHK-01');
    checks.push({
      id: 'CHK-01',
      status: bullStatus,
      util: (SR.BULL_STD / Math.max(0.01, r.ratioBull)) * 100,
      clause: chk01ClauseMeta.clause,
      clauseParts: chk01ClauseMeta.clauseParts,
      refIds: chk01ClauseMeta.refIds,
      strict,
      govCombo: null,
      metrics: { ratioBull: r.ratioBull, stdRatio: SR.BULL_STD },
      alerts: bullStatus !== 'pass' ? [{ kind: 'chk01', ownerKey: 'chk01', severity: bullStatus }] : []
    });

    // CHK-02: D_ret / d (BS EN 12927:2019 §8.3 Table 6 & GB 19402-2012 §4.2.5.1 Table 3: closed-loop haulage/counter rope >= 80; Open Loop N/A)
    const chk02ClauseMeta = buildClauseMeta('CHK-02');
    if (!r.hasReturnSheave) {
      checks.push({
        id: 'CHK-02',
        status: 'na',
        util: null,
        clause: chk02ClauseMeta.clause,
        clauseParts: chk02ClauseMeta.clauseParts,
        refIds: chk02ClauseMeta.refIds,
        strict,
        govCombo: null,
        metrics: { hasReturnSheave: false, ratioRet: null, stdRatio: SR.RET_STD },
        alerts: []
      });
    } else {
      const retStatus = r.ratioRet >= SR.RET_STD - 1e-12 ? 'pass' : 'fail';
      checks.push({
        id: 'CHK-02',
        status: retStatus,
        util: (SR.RET_STD / Math.max(0.01, r.ratioRet)) * 100,
        clause: chk02ClauseMeta.clause,
        clauseParts: chk02ClauseMeta.clauseParts,
        refIds: chk02ClauseMeta.refIds,
        strict,
        govCombo: null,
        metrics: { hasReturnSheave: true, ratioRet: r.ratioRet, stdRatio: SR.RET_STD },
        alerts: retStatus !== 'pass' ? [{ kind: 'chk02', ownerKey: 'chk02', severity: retStatus }] : []
      });
    }

    // CHK-03: Cable Safety Factor S_t & Rope Core Eligibility (EN 12927 Table 3/4/5, EN 12385-8 §5.5, EN 12930 §7.5.2, GB 19402 §4.1.2, §4.2.1 & §3.6.3)
    const SF = DESIGN_STD.SF_CABLE;
    const isSplicedRope = !!r.isSplicedRope;
    const corePolicy = r.ropeCorePolicy || evaluateRopeCorePolicy(s, r.ropeProvenance);
    const ropeProv = r.ropeProvenance || classifyRopeProps(s.d, s.mbl, s.q, s.ropeCore);
    const overSplice = isSplicedRope && (r.sfCableStat > SF.SPLICE_MAX + 1e-12);
    const belowEnMin = r.sfCable < SF.EN_MIN - 1e-12;
    const belowGbMin = r.sfCable <= SF.GB_STRICT_MIN + 1e-12;
    const coreFailed = corePolicy.status === 'fail';
    const coreConditional = corePolicy.status === 'warn';
    let sfStatus = 'pass';
    if (belowEnMin || (strict && belowGbMin) || overSplice || coreFailed) sfStatus = 'fail';
    else if (belowGbMin || coreConditional) sfStatus = 'warn';
    const sfReq = strict ? SF.GB_STRICT_MIN : SF.EN_MIN;
    const minUtil = (sfReq / Math.max(0.01, r.sfCable)) * 100;
    const spliceUtil = isSplicedRope ? (r.sfCableStat / SF.SPLICE_MAX) * 100 : null;
    const sfUtil = overSplice ? spliceUtil : minUtil;
    const failReasons = [];
    if (coreFailed) failReasons.push(corePolicy.reasonCode);
    if (overSplice) failReasons.push('overSpliceStat');
    if (belowEnMin) failReasons.push('belowEnMin');
    else if (strict && belowGbMin) failReasons.push('belowGbMin');
    const failReason = overSplice
      ? 'overSpliceStat'
      : (belowEnMin
        ? 'belowEnMin'
        : ((strict && belowGbMin)
          ? 'belowGbMin'
          : (coreFailed ? corePolicy.reasonCode : (belowGbMin ? 'belowGbMin' : null))));
    const chk03ClauseMeta = buildClauseMeta('CHK-03', { core: corePolicy.core, isSplicedRope });
    const chk03Alerts = corePolicy.status !== 'pass'
      ? [{ kind: 'chk03RopeCore', targetId: 'inRopeCore', severity: corePolicy.status, reasonCode: corePolicy.reasonCode }]
      : [];
    checks.push({
      id: 'CHK-03',
      status: sfStatus,
      util: sfUtil,
      clause: chk03ClauseMeta.clause,
      clauseParts: chk03ClauseMeta.clauseParts,
      refIds: chk03ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(overSplice ? r.spliceGovCombo : r.envCombos.governing.tension),
      metrics: {
        sfCable: r.sfCable,
        sfCableStat: r.sfCableStat,
        Tmax: r.Tmax,
        TmaxStat: r.TmaxStat,
        enMin: SF.EN_MIN,
        gbMin: SF.GB_STRICT_MIN,
        spliceMax: SF.SPLICE_MAX,
        isSplicedRope,
        spliceCeilingApplies: isSplicedRope,
        overSplice,
        belowEnMin,
        belowGbMin,
        coreFailed,
        coreConditional,
        failReason,
        failReasons,
        ropeCorePolicy: corePolicy,
        ropeProvenance: ropeProv,
        gbStartInertia: r.gbStartInertia,
        multiGrooveScope: r.multiGrooveScope
      },
      alerts: chk03Alerts
    });

    const pc = r.physicalConsistency || evaluatePhysicalConsistencyModel(s);

    // CHK-04: Euler Normal Non-Slip & Standard Line Friction Minimums (BS EN 12930 §7.2.3, §8.1(a) & §8.2.1; GB 19402 §3.6.5 & §5.3.4 — F-14, F-18)
    const eulerNormPassed = !r.hasSlackNorm && r.muErfNorm <= r.muZulNorm;
    const frictionFailed = pc.hasFrictionNonCompliance;
    const eulerNormStatus = (eulerNormPassed && !frictionFailed) ? 'pass' : 'fail';
    const eulerNormUtil = (r.hasSlackNorm || pc.fr.isZero || pc.froller.isZero)
      ? Infinity
      : Math.max(
        (r.muErfNorm / Math.max(0.0001, r.muZulNorm)) * 100,
        pc.fr.belowStdMin ? (pc.fr.stdMin / pc.fr.val) * 100 : 0,
        pc.froller.belowStdMin ? (pc.froller.stdMin / pc.froller.val) * 100 : 0
      );
    const chk04ClauseMeta = buildClauseMeta('CHK-04', { frictionFailed });
    const chk04Alerts = [];
    if (pc.fr.belowStdMin) chk04Alerts.push({ kind: 'chk04Fr', targetId: 'inFr', severity: 'fail' });
    if (pc.froller.belowStdMin) chk04Alerts.push({ kind: 'chk04Froller', targetId: 'inFroller', severity: 'fail' });
    checks.push({
      id: 'CHK-04',
      status: eulerNormStatus,
      util: eulerNormUtil,
      clause: chk04ClauseMeta.clause,
      clauseParts: chk04ClauseMeta.clauseParts,
      refIds: chk04ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(r.envCombos.governing.eulerNorm),
      metrics: {
        hasSlack: r.hasSlackNorm,
        hasSlackNorm: r.hasSlackNorm,
        TminNorm: r.TminNorm,
        muErf: r.muErfNorm, muZul: r.muZulNorm,
        factor: DESIGN_STD.EULER_NORM_FACTOR, slackLim: DESIGN_STD.SLACK_TENSION_KN,
        passed: eulerNormPassed,
        frictionFailed,
        frCheck: pc.fr,
        frollerCheck: pc.froller,
        govNormKey: r.govNormKey,
        govNormState: r.govNormState,
        gbStartInertia: r.gbStartInertia
      },
      alerts: chk04Alerts
    });

    // CHK-05: Euler Emergency Non-Slip (BS EN 12930 §8.1(b) & §8.2.1 — emergency-braking slack only, F-14)
    const eulerEmergStatus = (!r.hasSlackEmerg && r.muErfEmerg <= r.muZulEmerg) ? 'pass' : 'fail';
    const chk05ClauseMeta = buildClauseMeta('CHK-05');
    checks.push({
      id: 'CHK-05',
      status: eulerEmergStatus,
      util: r.hasSlackEmerg ? Infinity : (r.muErfEmerg / Math.max(0.0001, r.muZulEmerg)) * 100,
      clause: chk05ClauseMeta.clause,
      clauseParts: chk05ClauseMeta.clauseParts,
      refIds: chk05ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(r.envCombos.governing.eulerEmerg),
      metrics: {
        hasSlack: r.hasSlackEmerg,
        hasSlackEmerg: r.hasSlackEmerg,
        TminEmerg: r.TminEmerg,
        muErf: r.muErfEmerg, muZul: r.muZulEmerg,
        factor: DESIGN_STD.EULER_EMERG_FACTOR, slackLim: DESIGN_STD.SLACK_TENSION_KN,
        passed: !r.hasSlackEmerg && r.muErfEmerg <= r.muZulEmerg,
        govEmergKey: r.govEmergKey,
        govEmergState: r.govEmergState
      },
      alerts: []
    });

    // CHK-06: Car-End Minimum Haul-Rope Tension > T_trip (BS EN 13796-1 §10.1(a), BS EN 12930 §7.5.2(e), GB 19402 §8.6.2 & §4.2.4)
    const tb = r.trackBrake;
    const tbGov = tb.governing;
    const tminCar = tb.TminCar;
    const hasCarSlack = tb.hasCarSlack;
    const warnMargin = DESIGN_STD.TTRIP.WARN_MARGIN;
    const tminStatus = (!hasCarSlack && tminCar > r.Ttrip * warnMargin)
      ? 'pass'
      : ((!hasCarSlack && tminCar > r.Ttrip) ? 'warn' : 'fail');
    const chk06ClauseMeta = buildClauseMeta('CHK-06');
    checks.push({
      id: 'CHK-06',
      status: tminStatus,
      util: (hasCarSlack || tminCar <= 0) ? Infinity : (r.Ttrip / tminCar) * 100,
      clause: chk06ClauseMeta.clause,
      clauseParts: chk06ClauseMeta.clauseParts,
      refIds: chk06ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(r.envCombos.governing.minTension),
      metrics: {
        Tmin: r.Tmin,
        TminCar: tminCar,
        TmaxCar: tb.TmaxCar,
        Ttrip: r.Ttrip,
        TtripEN: r.TtripEN,
        TtripENAltCar: r.TtripENAltCar,
        TtripGB: r.TtripGB,
        hasCarSlack,
        aboveTrip: !hasCarSlack && tminCar > r.Ttrip,
        warnMargin,
        enMinKn: DESIGN_STD.TTRIP.EN_MIN_KN,
        gbFactor: DESIGN_STD.TTRIP.GB_TMAX_FACTOR,
        gbBrakeDecel: DESIGN_STD.TTRIP.GB_BRAKE_DECEL,
        enClause: DESIGN_STD.TTRIP.EN_CLAUSE,
        gbClause: DESIGN_STD.TTRIP.GB_CLAUSE,
        car: tbGov.car,
        dir: tbGov.dir,
        regime: tbGov.regime,
        category: tbGov.category,
        x: tbGov.x,
        carPosition: tbGov.carPosition,
        enSensitivity: tb.enSensitivity,
        gb15Check: tb.gb15Check,
        normalMin: tb.normalMin,
        emergMin: tb.emergMin
      },
      alerts: []
    });

    // CHK-07: Max Line Speed
    const SPD = DESIGN_STD.SPEED_MAX;
    let vStatus = 'pass';
    if (s.v > SPD.EN) vStatus = 'fail';
    else if (s.v > SPD.GB) vStatus = strict ? 'fail' : 'warn';
    const vLim = strict ? SPD.GB : SPD.EN;
    const chk07ClauseMeta = buildClauseMeta('CHK-07');
    checks.push({
      id: 'CHK-07',
      status: vStatus,
      util: (s.v / vLim) * 100,
      clause: chk07ClauseMeta.clause,
      clauseParts: chk07ClauseMeta.clauseParts,
      refIds: chk07ClauseMeta.refIds,
      strict,
      govCombo: null,
      metrics: { v: s.v, enMax: SPD.EN, gbMax: SPD.GB },
      alerts: vStatus !== 'pass' ? [{ kind: 'chk07', targetId: 'inV', severity: vStatus }] : []
    });

    // CHK-08: Standard Accelerations & Carriage Capacity
    // BS EN 12930 §7.2.2(a),(b)(1): a_start >= 0.15, a_b,serv >= 0.40 (no numeric ceiling; EN 12929-1 §10.2.4 defers to EN 13223, unavailable in project refs).
    // GB 19402-2012: §5.1.1 a_start >= 0.15, §3.1.5 a_start <= 0.50, §5.5.1 a_b,serv >= 0.50, §5.5.3 a_b,emg <= 2.00; TSG S7005 Annex 2 §2.5(3) & §3.2.5(3) <= 1.50 (type-test warn).
    const ACC = DESIGN_STD.ACCEL;
    const abServMin = strict ? ACC.SERV_GB_MIN : ACC.SERV_EN_MIN;
    const aStartMinOk = s.aStart >= ACC.START_MIN - 1e-12;
    const aStartMaxOk = !strict || (s.aStart <= ACC.START_GB_MAX + 1e-12);
    const aStartOk = aStartMinOk && aStartMaxOk;
    const abServOk = s.abServ >= abServMin - 1e-12;
    const abEmergOk = s.abEmerg <= ACC.EMERG_MAX + 1e-12;
    const abOrderOk = pc.abOrderOk;
    const gb552Serv = r.braking.serv.gbReducedForce;
    const gb552Emerg = r.braking.emerg.gbReducedForce;
    const gb552Ok = !strict || (gb552Serv.canStop && gb552Emerg.canStop);
    const accelOk = aStartOk && abServOk && abEmergOk && abOrderOk && gb552Ok;
    const tsgWarn = strict && s.abEmerg > ACC.EMERG_TSG_WARN + 1e-12 && abEmergOk;
    const activeMaxPax = Math.max(s.paxUp, s.paxDown);
    const paxUpWithinCap = s.paxUp <= s.cap;
    const paxDownWithinCap = s.paxDown <= s.cap;
    const paxWithinCap = paxUpWithinCap && paxDownWithinCap;
    let dynStatus = 'pass';
    if (!accelOk || !paxWithinCap) dynStatus = 'fail';
    else if (tsgWarn) dynStatus = 'warn';
    const minAppliedBrake = Math.min(r.TbrakeServBull, r.TbrakeEmergBull);
    const gb552Util = (strict && r.MstatBull > 1e-9)
      ? (gb552Serv.minStopTorqueBull / Math.max(1e-6, minAppliedBrake)) * 100
      : 0;
    const utilDyn = Math.max(
      (ACC.START_MIN / Math.max(0.01, s.aStart)) * 100,
      strict ? (s.aStart / ACC.START_GB_MAX) * 100 : 0,
      (s.abEmerg / ACC.EMERG_MAX) * 100,
      (abServMin / Math.max(0.01, s.abServ)) * 100,
      !abOrderOk ? (s.abServ / Math.max(0.01, s.abEmerg)) * 100 : 0,
      gb552Util,
      (activeMaxPax / Math.max(1, s.cap)) * 100
    );
    const chk08Alerts = [];
    if (!aStartOk) chk08Alerts.push({ kind: 'chk08Astart', targetId: 'inAstart', severity: 'fail', violation: !aStartMinOk ? 'belowMin' : 'aboveGbMax' });
    if (!abServOk) chk08Alerts.push({ kind: 'chk08AbServ', targetId: 'inAbServ', severity: 'fail' });
    if (!abEmergOk || tsgWarn) chk08Alerts.push({ kind: 'chk08AbEmerg', targetId: 'inAbEmerg', severity: !abEmergOk ? 'fail' : 'warn' });
    if (!abOrderOk) chk08Alerts.push({ kind: 'chk08BrakeOrder', ownerKey: 'brakeOrder', severity: 'fail' });
    if (strict && !gb552Serv.canStop && abServOk) chk08Alerts.push({ kind: 'chk08Gb552Serv', targetId: 'inAbServ', severity: 'fail' });
    if (strict && !gb552Emerg.canStop && abEmergOk) chk08Alerts.push({ kind: 'chk08Gb552Emerg', targetId: 'inAbEmerg', severity: 'fail' });
    if (!paxUpWithinCap) chk08Alerts.push({ kind: 'chk08PaxUp', ownerKey: 'paxUpCap', severity: 'fail' });
    if (!paxDownWithinCap) chk08Alerts.push({ kind: 'chk08PaxDown', ownerKey: 'paxDownCap', severity: 'fail' });
    const chk08ClauseMeta = buildClauseMeta('CHK-08');
    checks.push({
      id: 'CHK-08',
      status: dynStatus,
      util: utilDyn,
      clause: chk08ClauseMeta.clause,
      clauseParts: chk08ClauseMeta.clauseParts,
      refIds: chk08ClauseMeta.refIds,
      strict,
      govCombo: null,
      metrics: {
        aStart: s.aStart, abServ: s.abServ, abEmerg: s.abEmerg,
        activeMaxPax, cap: s.cap, paxUp: s.paxUp, paxDown: s.paxDown,
        aStartMin: ACC.START_MIN,
        aStartMax: strict ? ACC.START_GB_MAX : null,
        aStartGbMax: ACC.START_GB_MAX,
        aStartMinOk, aStartMaxOk, aStartOk,
        abServMin, abServOk,
        abEmergMax: ACC.EMERG_MAX, abEmergTsgWarn: ACC.EMERG_TSG_WARN, abEmergOk, abOrderOk, tsgWarn,
        gbReducedForce: {
          active: strict,
          ok: gb552Ok,
          serv: gb552Serv,
          emerg: gb552Emerg,
          clause: DESIGN_STD.BRAKE.GB_REDUCED_CLAUSE
        },
        safetyBrakeLocation: r.braking.location,
        clauses: {
          aStartMin: strict ? ACC.START_GB_MIN_CLAUSE : ACC.START_EN_MIN_CLAUSE,
          aStartMax: strict ? ACC.START_GB_MAX_CLAUSE : null,
          abServMin: strict ? ACC.SERV_GB_MIN_CLAUSE : ACC.SERV_EN_MIN_CLAUSE,
          abEmergMax: ACC.EMERG_GB_MAX_CLAUSE,
          abEmergEnNote: ACC.EMERG_EN_REF_CLAUSE,
          abEmergTsg: ACC.EMERG_TSG_CLAUSE,
          gbReducedForce: DESIGN_STD.BRAKE.GB_REDUCED_CLAUSE
        }
      },
      alerts: chk08Alerts
    });

    // CHK-09: Track Geometry, Gradient Model Domain & Standard Track/Drive Requirements
    // Neither EN 12929-1 §5.2, EN 13107 §11.6.1 nor GB 19402 imposes a maximum gradient prohibition (NO standards FAIL for slope).
    // > 100% (45°) is explicitly flagged as a 1D constant-gradient Model Limitation (WARN, never standards FAIL).
    // Real standard provisions are evaluated strictly on their primary-text conditions:
    //   - Solid track bed: EN 13107 §11.6.1 (> 300 ‰ = > 30%); GB 19402 §7.5.3 (> 30% rigid; ballast only if < 30% AND v < 5 m/s)
    //   - Recovery drive: EN 12929-1 §10.1.1 (mandatory if L > 500 m; conditional omission only if L <= 500 m with gravity/§13.2 rescue)
    //   - Auxiliary/emergency drive: GB 19402 §5.2.1 (in EN_GB: grade >= 60%, H >= 500 m, L > 1000 m, or line pax 2*cap >= 100; tunnel >500/200 m out of scope) + dual power (§6.1.1)
    const SL = DESIGN_STD.SLOPE_GRADE_PCT;
    const exceedsModelDomain = r.gradePct > SL.MODEL_DOMAIN_MAX_PCT + 1e-12;
    const rigidBedEn = r.gradePct > SL.RIGID_BED_EN + 1e-12;
    const rigidBedGbGrade = r.gradePct > SL.RIGID_BED_GB + 1e-12;
    const rigidBedRequired = rigidBedEn || rigidBedGbGrade;
    const ballastPermittedEn = !rigidBedEn;
    const ballastPermittedGb = (r.gradePct < SL.RIGID_BED_GB - 1e-12) && (s.v < SL.GB_BALLAST_MAX_V - 1e-12);
    const gbBallastExcludedBySpeedOrEqual30 = strict && !rigidBedGbGrade && !ballastPermittedGb;
    const enRecoveryMandatory = s.L > SL.EN_RECOVERY_MAX_L + 1e-12;
    const linePax = 2 * s.cap;
    const gbAuxByGrade = r.gradePct >= SL.GB_AUX_MIN_GRADE - 1e-12;
    const gbAuxByH = s.H >= SL.GB_AUX_MIN_H - 1e-12;
    const gbAuxByL = s.L > SL.GB_AUX_MAX_L + 1e-12;
    const gbAuxByLinePax = linePax >= SL.GB_AUX_MIN_LINE_PAX;
    const gbAuxTriggers = [];
    if (gbAuxByGrade) gbAuxTriggers.push('grade');
    if (gbAuxByH) gbAuxTriggers.push('H');
    if (gbAuxByL) gbAuxTriggers.push('L');
    if (gbAuxByLinePax) gbAuxTriggers.push('linePax');
    const gbAuxRequired = strict && gbAuxTriggers.length > 0;
    const slopeStatus = exceedsModelDomain ? 'warn' : 'pass';
    const chk09ClauseMeta = buildClauseMeta('CHK-09');
    checks.push({
      id: 'CHK-09',
      status: slopeStatus,
      util: (r.gradePct / SL.MODEL_DOMAIN_MAX_PCT) * 100,
      clause: chk09ClauseMeta.clause,
      clauseParts: chk09ClauseMeta.clauseParts,
      refIds: chk09ClauseMeta.refIds,
      strict,
      govCombo: null,
      metrics: {
        gradePct: r.gradePct,
        alphaDeg: r.alphaDeg,
        L: s.L,
        H: s.H,
        v: s.v,
        cap: s.cap,
        linePax,
        modelDomainMaxPct: SL.MODEL_DOMAIN_MAX_PCT,
        modelDomainMaxDeg: SL.MODEL_DOMAIN_MAX_DEG,
        exceedsModelDomain,
        verdictKind: exceedsModelDomain ? 'modelLimitation' : 'withinModelDomain',
        rigidBedPct: SL.RIGID_BED_EN,
        gbBallastMaxV: SL.GB_BALLAST_MAX_V,
        enRecoveryMaxL: SL.EN_RECOVERY_MAX_L,
        gbAuxMinGrade: SL.GB_AUX_MIN_GRADE,
        gbAuxMinH: SL.GB_AUX_MIN_H,
        gbAuxMaxL: SL.GB_AUX_MAX_L,
        gbAuxMinLinePax: SL.GB_AUX_MIN_LINE_PAX,
        requirements: {
          rigidBedEn,
          rigidBedGbGrade,
          rigidBedRequired,
          ballastPermittedEn,
          ballastPermittedGb,
          gbBallastExcludedBySpeedOrEqual30,
          enRecoveryMandatory,
          gbAuxActiveInMode: strict,
          gbAuxByGrade,
          gbAuxByH,
          gbAuxByL,
          gbAuxByLinePax,
          gbAuxTriggers,
          gbAuxRequired,
          gbDualPowerRequired: gbAuxRequired,
          gbTunnelNotModeled: true
        },
        clauses: {
          enRigid: SL.EN_RIGID_CLAUSE,
          gbRigid: SL.GB_RIGID_CLAUSE,
          enRecovery: SL.EN_RECOVERY_CLAUSE,
          gbAux: SL.GB_AUX_CLAUSE,
          gbDualPower: SL.GB_DUAL_POWER_CLAUSE
        }
      },
      alerts: exceedsModelDomain ? [{ kind: 'chk09', ownerKey: 'chk09', severity: 'warn', reason: 'modelLimitation' }] : []
    });

    // CHK-10: Standard IEC Motor Range & Rotary Inertia Inclusion (BS EN 12930 §9.1 & §9.4 / GB 19402 §5.3.2 — F-18)
    const maxIEC = r.maxIEC;
    const jrotCheck = pc.jrot;
    const chk10Status = r.motorOutOfRange ? 'fail' : (jrotCheck.unacknowledgedZero ? 'warn' : 'pass');
    const chk10ClauseMeta = buildClauseMeta('CHK-10', { jrotIsZero: jrotCheck.isZero });
    const chk10Alerts = jrotCheck.unacknowledgedZero
      ? [{ kind: 'chk10JrotZero', targetId: 'inJrot', severity: 'warn' }]
      : [];
    checks.push({
      id: 'CHK-10',
      status: chk10Status,
      util: (r.reqIEC / maxIEC) * 100,
      clause: chk10ClauseMeta.clause,
      clauseParts: chk10ClauseMeta.clauseParts,
      refIds: chk10ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(r.envCombos.governing.motor),
      metrics: {
        motorOutOfRange: r.motorOutOfRange,
        reqIEC: r.reqIEC,
        motorIEC: r.motorIEC,
        maxIEC,
        motorSelection: r.motorSelection,
        jrotCheck
      },
      alerts: chk10Alerts
    });

    // CHK-11: Lateral Wind Overturning Stability (In Operation)
    const otStatus = r.Sot >= ENV_STD.OT_SF_MIN ? 'pass' : 'fail';
    const otUtil = Number.isFinite(r.Sot) ? (ENV_STD.OT_SF_MIN / Math.max(0.01, r.Sot)) * 100 : 0;
    const chk11ClauseMeta = buildClauseMeta('CHK-11');
    checks.push({
      id: 'CHK-11',
      status: otStatus,
      util: otUtil,
      clause: chk11ClauseMeta.clause,
      clauseParts: chk11ClauseMeta.clauseParts,
      refIds: chk11ClauseMeta.refIds,
      strict,
      govCombo: getGovCombo(r.envCombos.governing.wind),
      metrics: {
        Sot: r.Sot, otSfMin: ENV_STD.OT_SF_MIN,
        Mrest: r.Mrest, MrestKnm: r.MrestKnm, Mot: r.Mot, MotKnm: r.MotKnm, Fw: r.Fw, FwKn: r.FwKn, cf: r.cf,
        cfSrc: strict ? 'GB 19402 Table 2' : 'EN 13796-1 §6.2.3(b)(1)',
        trackGauge: r.trackGauge, windHeight: r.windHeight
      },
      alerts: []
    });

    // CHK-12: Out-of-Service Wind Overturning Stability & Station Shelter Status (F-12)
    // Strictly separate from CHK-11 (in operation) and operating EN 12930 §7.2.4(a) wind/ice combinations.
    const oos = r.outOfServiceOverturning;
    const chk12ClauseMeta = buildClauseMeta('CHK-12');
    const oosUtil = oos.sheltered
      ? null
      : (Number.isFinite(oos.Sot) ? (oos.otSfMin / Math.max(0.01, oos.Sot)) * 100 : 0);
    checks.push({
      id: 'CHK-12',
      status: oos.status,
      util: oosUtil,
      clause: chk12ClauseMeta.clause,
      clauseParts: chk12ClauseMeta.clauseParts,
      refIds: chk12ClauseMeta.refIds,
      strict,
      govCombo: null,
      metrics: {
        stationWindShelter: oos.stationWindShelter,
        sheltered: oos.sheltered,
        applicable: oos.applicable,
        exemptionReasonCode: oos.exemptionReasonCode,
        Sot: oos.Sot,
        otSfMin: oos.otSfMin,
        governingStd: oos.governingStd,
        Mrest: oos.Mrest,
        MrestKnm: oos.MrestKnm,
        Fw: oos.Fw,
        FwKn: oos.FwKn,
        Mot: oos.Mot,
        MotKnm: oos.MotKnm,
        en: oos.en,
        gb: oos.gb,
        trackGauge: r.trackGauge,
        windHeight: r.windHeight,
        usesOperatingIceCombos: false,
        usesOperatingWindQ: false
      },
      alerts: []
    });

    return checks.map(c => Object.assign(c, {
      loadDependent: LOAD_DEPENDENT_CHECK_SET.has(c.id),
      governingCase: null
    }));
  }

  function summarizeChecks(checks) {
    const nActive = checks.filter(c => c.status !== 'na').length;
    const nPass = checks.filter(c => c.status === 'pass').length;
    const nWarn = checks.filter(c => c.status === 'warn').length;
    const nFail = checks.filter(c => c.status === 'fail').length;
    const overallState = nFail > 0 ? 'fail' : (nWarn > 0 ? 'warn' : 'pass');
    return { nActive, nPass, nWarn, nFail, overallState };
  }

  function aggregateEnvelopeCheckModel(checkId, caseEntries, isLoadDependent) {
    const loadDep = isLoadDependent !== undefined ? !!isLoadDependent : LOAD_DEPENDENT_CHECK_SET.has(checkId);
    const baseEntry = caseEntries[0];
    if (!loadDep) {
      return Object.assign({}, baseEntry.check, { loadDependent: false, governingCase: null });
    }

    // Explicit N/A aggregation rule ('ignore-na-unless-all-na'):
    // 1) 'na' cases never override or mask a valid pass/warn/fail result.
    // 2) Only when all design-envelope cases are 'na' does the aggregated check become 'na' (governingCase=null).
    // 3) Among applicable cases, pick worst severity (fail > warn > pass), tie-break by highest util,
    //    then canonical order (n/0 -> 0/n -> n/n -> 0/0).
    const applicable = caseEntries.filter(e => e && e.check && e.check.status !== 'na');
    if (applicable.length === 0) {
      return Object.assign({}, baseEntry.check, {
        status: 'na',
        util: null,
        loadDependent: true,
        governingCase: null
      });
    }

    const utilScore = u => {
      if (u === null || u === undefined || Number.isNaN(u)) return -Infinity;
      return u;
    };
    let winner = applicable[0];
    let winRank = CHECK_STATUS_RANK[winner.check.status] || 0;
    let winUtil = utilScore(winner.check.util);
    for (let i = 1; i < applicable.length; i++) {
      const cand = applicable[i];
      const cRank = CHECK_STATUS_RANK[cand.check.status] || 0;
      const cUtil = utilScore(cand.check.util);
      const rankBetter = cRank > winRank;
      const utilBetter = cRank === winRank && (
        (cUtil === Infinity && winUtil !== Infinity) ||
        (Number.isFinite(cUtil) && Number.isFinite(winUtil) && cUtil > winUtil + 1e-9) ||
        (Number.isFinite(cUtil) && winUtil === -Infinity)
      );
      if (rankBetter || utilBetter) {
        winner = cand;
        winRank = cRank;
        winUtil = cUtil;
      }
    }

    const gov = winner.resolvedCase || winner.envCase;
    return Object.assign({}, winner.check, {
      loadDependent: true,
      governingCase: { id: gov.id, code: gov.code, paxUp: gov.paxUp, paxDown: gov.paxDown }
    });
  }

  function evaluateDesignEnvelopeModel(s, precomputedCases) {
    const pre = precomputedCases || {};
    const casesById = {};
    const envCaseList = [];
    const snowAsymmetricChecked = !!s.snowEnabled;
    const envDefs = snowAsymmetricChecked
      ? DESIGN_ENVELOPE_CASES.concat(DESIGN_ENVELOPE_SNOW_CASES)
      : DESIGN_ENVELOPE_CASES;

    for (const def of envDefs) {
      const paxUp = def.paxUpMode === 'cap' ? s.cap : 0;
      const paxDown = def.paxDownMode === 'cap' ? s.cap : 0;
      const snowPattern = snowAsymmetricChecked ? def.snowPattern : 'none';
      let sc = pre[def.id];
      if (!sc) {
        const sCase = Object.assign({}, s, { loadMode: def.scenarioKey, paxUp, paxDown });
        const rCase = computeFunicular(sCase, { snowPattern });
        const checksCase = evaluateChecksModel(sCase, rCase);
        const summaryCase = summarizeChecks(checksCase);
        sc = {
          key: def.scenarioKey, valid: true, reasonCode: null, cap: s.cap,
          paxUp, paxDown, snowPattern,
          upDisplay: String(paxUp), downDisplay: String(paxDown),
          s: sCase, r: rCase, checks: checksCase, summary: summaryCase
        };
      }
      const envRec = {
        id: def.id,
        code: def.code,
        scenarioKey: def.scenarioKey,
        paxUp,
        paxDown,
        snowPattern,
        s: sc.s,
        r: sc.r,
        checks: sc.checks,
        summary: sc.summary,
        checksById: new Map(sc.checks.map(c => [c.id, c]))
      };
      casesById[def.id] = envRec;
      envCaseList.push(envRec);
    }

    const caseRefOf = caseId => {
      const rec = casesById[caseId];
      return rec ? { id: rec.id, code: rec.code, paxUp: rec.paxUp, paxDown: rec.paxDown } : null;
    };

    const resolveCaseForCheck = (checkId, ec) => {
      const r = ec.r;
      let resolvedId = ec.id;
      if (checkId === 'CHK-03') {
        const chk03 = ec.checksById.get('CHK-03');
        resolvedId = (chk03 && chk03.metrics && chk03.metrics.overSplice)
          ? (r.govTmaxStatCaseId || ec.id)
          : (r.govTmaxCaseId || ec.id);
      } else if (checkId === 'CHK-04') {
        resolvedId = ec.id;
      } else if (checkId === 'CHK-05') {
        resolvedId = (r.hasSlackEmerg && r.govTminEmergCaseId) ? r.govTminEmergCaseId : (r.govEmergCaseId || ec.id);
      } else if (checkId === 'CHK-06') {
        resolvedId = ec.id;
      } else if (checkId === 'CHK-10') {
        resolvedId = ec.id;
      }
      return caseRefOf(resolvedId) || { id: ec.id, code: ec.code, paxUp: ec.paxUp, paxDown: ec.paxDown };
    };

    const checks = CHECK_IDS.map(checkId => {
      const isLoadDep = LOAD_DEPENDENT_CHECK_SET.has(checkId);
      const entries = envCaseList.map(ec => ({
        envCase: { id: ec.id, code: ec.code, paxUp: ec.paxUp, paxDown: ec.paxDown },
        resolvedCase: isLoadDep ? resolveCaseForCheck(checkId, ec) : null,
        check: ec.checksById.get(checkId)
      }));
      return aggregateEnvelopeCheckModel(checkId, entries, isLoadDep);
    });

    const summary = summarizeChecks(checks);
    const hasSlackNorm = envCaseList.some(ec => ec.r.hasSlackNorm);
    const hasSlackEmerg = envCaseList.some(ec => ec.r.hasSlackEmerg);
    const hasSlack = envCaseList.some(ec => ec.r.hasSlack);
    const TminNorm = Math.min(...envCaseList.map(ec => ec.r.TminNorm));
    const TminEmerg = Math.min(...envCaseList.map(ec => ec.r.TminEmerg));

    let govMotor = envCaseList[0];
    for (const ec of envCaseList) {
      if (ec.r.reqIEC > govMotor.r.reqIEC + 1e-9) govMotor = ec;
    }
    const envReqIEC = govMotor.r.reqIEC;
    const envFoundIEC = IEC_MOTORS.find(p => p >= envReqIEC);
    const envOutOfRange = envFoundIEC === undefined;

    const cleanCases = {};
    for (const ec of envCaseList) {
      cleanCases[ec.id] = {
        id: ec.id,
        code: ec.code,
        scenarioKey: ec.scenarioKey,
        paxUp: ec.paxUp,
        paxDown: ec.paxDown,
        s: ec.s,
        r: ec.r,
        checks: ec.checks,
        summary: ec.summary
      };
    }

    return {
      scope: 'designEnvelope',
      caseCodes: envDefs.map(c => c.code),
      snowAsymmetricChecked,
      naAggregationRule: 'ignore-na-unless-all-na',
      cases: cleanCases,
      checks,
      summary,
      hasSlack,
      hasSlackNorm,
      hasSlackEmerg,
      TminNorm,
      TminEmerg,
      motor: {
        governingCase: {
          id: govMotor.id,
          code: govMotor.code,
          paxUp: govMotor.paxUp,
          paxDown: govMotor.paxDown
        },
        governingKey: govMotor.scenarioKey,
        reqIEC: envReqIEC,
        motorIEC: envOutOfRange ? null : envFoundIEC,
        outOfRange: envOutOfRange,
        Pmotor: govMotor.r.Pmotor,
        Prms: govMotor.r.Prms,
        Ppeak: govMotor.r.Ppeak
      }
    };
  }

  function evaluateCustomPaxModel(customPax, cap) {
    const parseSide = v => {
      if (v === null || v === undefined) return { ok: false, val: NaN, raw: '' };
      const str = String(v).trim();
      if (str === '') return { ok: false, val: NaN, raw: '' };
      const n = Number(str);
      return { ok: Number.isFinite(n), val: n, raw: str };
    };
    const upP = parseSide(customPax && customPax.up !== undefined ? customPax.up : NaN);
    const dnP = parseSide(customPax && customPax.down !== undefined ? customPax.down : NaN);
    const upDisplay = upP.raw !== '' ? upP.raw : '?';
    const downDisplay = dnP.raw !== '' ? dnP.raw : '?';

    if (!upP.ok || !dnP.ok) {
      const isEmpty = upP.raw === '' || dnP.raw === '';
      return { valid: false, up: NaN, down: NaN, upDisplay, downDisplay, reasonCode: isEmpty ? 'empty' : 'nonNumeric', cap };
    }
    if (!Number.isInteger(upP.val) || !Number.isInteger(dnP.val) || upP.val < 0 || dnP.val < 0) {
      return { valid: false, up: upP.val, down: dnP.val, upDisplay, downDisplay, reasonCode: 'nonInteger', cap };
    }
    if (upP.val > cap || dnP.val > cap) {
      return { valid: false, up: upP.val, down: dnP.val, upDisplay, downDisplay, reasonCode: 'exceedsCap', cap };
    }
    return { valid: true, up: upP.val, down: dnP.val, upDisplay, downDisplay, reasonCode: null, cap };
  }

  function computeAllLoadScenariosModel(s, customPax) {
    const activeKey = (s.loadMode === 'sym' || s.loadMode === 'custom') ? s.loadMode : 'asym';
    const runOne = (key, paxUp, paxDown) => {
      const sCase = Object.assign({}, s, { loadMode: key, paxUp, paxDown });
      const rCase = computeFunicular(sCase);
      const checks = evaluateChecksModel(sCase, rCase);
      const summary = summarizeChecks(checks);
      return {
        key, valid: true, reasonCode: null, cap: s.cap,
        paxUp, paxDown,
        upDisplay: String(paxUp), downDisplay: String(paxDown),
        s: sCase, r: rCase, checks, summary
      };
    };

    const asym = runOne('asym', s.cap, 0);
    const sym = runOne('sym', s.cap, s.cap);

    const cpArg = customPax || { up: s.paxUp, down: s.paxDown };
    const cCheck = evaluateCustomPaxModel(cpArg, s.cap);
    let custom;
    if (cCheck.valid) {
      custom = runOne('custom', cCheck.up, cCheck.down);
      custom.upDisplay = cCheck.upDisplay;
      custom.downDisplay = cCheck.downDisplay;
    } else {
      custom = {
        key: 'custom', valid: false, reasonCode: cCheck.reasonCode, cap: cCheck.cap,
        paxUp: cCheck.up, paxDown: cCheck.down,
        upDisplay: cCheck.upDisplay, downDisplay: cCheck.downDisplay,
        s: null, r: null, checks: null, summary: null
      };
    }

    // Design Envelope covers the 4 standard boundary loading cases (n/0, 0/n, n/n, 0/0) — NEVER Custom (What-If only)
    const designEnvelope = evaluateDesignEnvelopeModel(s, { asym_up: asym, sym_full: sym });
    const mEnv = designEnvelope.motor;
    const envelope = {
      governingKey: mEnv.governingKey,
      governingCaseId: mEnv.governingCase.id,
      governingCode: mEnv.governingCase.code,
      governingPaxUp: mEnv.governingCase.paxUp,
      governingPaxDown: mEnv.governingCase.paxDown,
      reqIEC: mEnv.reqIEC,
      motorIEC: mEnv.motorIEC,
      outOfRange: mEnv.outOfRange,
      Pmotor: mEnv.Pmotor,
      Prms: mEnv.Prms,
      Ppeak: mEnv.Ppeak
    };

    return { activeKey, scenarios: { asym, sym, custom }, designEnvelope, envelope };
  }
