// Multi-tile room footprints and top-down furnishing plans. Coordinates in
// decor use boundary-space units: .5 is the centre of the first grid cell.
// useCell is a real walkable cell that residents path into before interacting.

const LAIR_ROOM_BLUEPRINTS = {
  signature_chamber:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'signature_core',x:2,y:.85,scale:1.25},{type:'command_table',x:2,y:1.75,scale:.9}]},
  command_centre:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'console_wide',x:2,y:.55,scale:1.25},{type:'command_table',x:2,y:1.65,scale:1.05},{type:'chair',x:1.05,y:1.7},{type:'chair',x:2.95,y:1.7}]},
  intel_room:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'case_wall',x:.45,y:1.15,scale:1.15},{type:'screen_wall',x:1.5,y:.5,scale:1.15},{type:'intel_desk',x:1.6,y:1.55},{type:'chair',x:1.55,y:2.18}]},
  cyber_suite:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'server_rack',x:.45,y:.8},{type:'server_rack',x:2.55,y:.8},{type:'cyber_console',x:1.5,y:1.28,scale:1.15},{type:'chair',x:1.5,y:1.92}]},
  research_lab:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'lab_bench',x:1.05,y:.65,scale:1.1},{type:'lab_bench',x:2.95,y:.65,scale:1.1},{type:'specimen_tank',x:.55,y:1.75},{type:'specimen_tank',x:3.45,y:1.75},{type:'analysis_table',x:2,y:1.65}]},
  workshop:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'workbench',x:2,y:.58,scale:1.35},{type:'tool_rack',x:.48,y:1.42},{type:'parts_crate',x:3.45,y:1.75},{type:'assembly_table',x:2,y:1.65}]},
  vehicle_bay:{w:5,h:4,doorOffset:2,useCell:{x:2,y:2},decor:[{type:'vehicle_pad',x:2.5,y:1.65,scale:1.55},{type:'tool_chest',x:.55,y:.75},{type:'tool_chest',x:4.45,y:.75},{type:'garage_console',x:4.35,y:2.6},{type:'parts_crate',x:.6,y:2.75}]},
  barracks:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'bunk',x:.55,y:.72},{type:'bunk',x:3.45,y:.72},{type:'bunk',x:.55,y:2.12},{type:'bunk',x:3.45,y:2.12},{type:'locker_bank',x:2,y:.38,scale:1.15}]},
  villain_quarters:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'bed',x:.72,y:.75,scale:1.15},{type:'wardrobe',x:2.55,y:.65},{type:'personal_desk',x:2.05,y:1.65},{type:'chair',x:2.05,y:2.15}]},
  medical_bay:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'medical_bed',x:.72,y:1.1},{type:'medical_bed',x:2.28,y:1.1},{type:'medical_console',x:1.5,y:.42},{type:'medicine_cabinet',x:2.55,y:2.25}]},
  vault:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'vault_door',x:1.5,y:.55,scale:1.3},{type:'cash_crate',x:.65,y:1.75},{type:'cash_crate',x:2.35,y:1.75},{type:'deposit_table',x:1.5,y:1.6}]},
  holding_cells:{w:4,h:3,doorOffset:1,useCell:{x:1,y:1},captiveCells:[{x:2,y:1}],decor:[{type:'cell_partition',x:3,y:1.35,scale:1.25},{type:'holding_console',x:.65,y:.72},{type:'interview_table',x:1.35,y:1.6},{type:'chair',x:.75,y:1.6},{type:'chair',x:1.95,y:1.6}]},
  security_control:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'screen_wall',x:1.5,y:.48,scale:1.25},{type:'security_desk',x:1.5,y:1.35,scale:1.15},{type:'chair',x:1.5,y:2.05},{type:'alarm_column',x:2.55,y:1.65}]},
  training_room:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'training_mat',x:1.25,y:1.25,scale:1.25},{type:'training_mat',x:2.75,y:1.25,scale:1.25},{type:'weights',x:.55,y:.55},{type:'combat_dummy',x:3.45,y:.7},{type:'combat_dummy',x:3.45,y:2.05}]},
  meeting_room:{w:4,h:3,doorOffset:1,useCell:{x:2,y:1},decor:[{type:'meeting_table',x:2,y:1.38,scale:1.35},{type:'chair',x:.75,y:1.4},{type:'chair',x:3.25,y:1.4},{type:'chair',x:1.35,y:.58},{type:'chair',x:2.65,y:.58},{type:'chair',x:1.35,y:2.18},{type:'chair',x:2.65,y:2.18}]},
  escape_tunnel:{w:3,h:3,doorOffset:1,useCell:{x:1,y:1},decor:[{type:'tunnel_hatch',x:1.5,y:1.15,scale:1.45},{type:'escape_map',x:.5,y:.55},{type:'go_bag',x:.65,y:2.25},{type:'go_bag',x:2.35,y:2.25}]},
  containment_wing:{w:5,h:4,doorOffset:2,useCell:{x:2,y:2},captiveCells:[{x:1,y:1},{x:3,y:1}],decor:[{type:'containment_pod',x:1.25,y:1.05,scale:1.3},{type:'containment_pod',x:3.75,y:1.05,scale:1.3},{type:'containment_console',x:2.5,y:2.25,scale:1.25},{type:'field_generator',x:.55,y:2.65},{type:'field_generator',x:4.45,y:2.65}]},
};

function lairBlueprint(facilityId) {
  return LAIR_ROOM_BLUEPRINTS[facilityId] || {kind:'prop',w:1,h:1,useCell:{x:0,y:0},decor:[]};
}
