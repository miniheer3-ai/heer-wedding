import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { supabase } from "./supabase.js";

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const EVENTS = [
  { id:"chunni",         label:"Chunni Ceremony",            side:"Joint", venue:"Bride's House, Cloverdale",          date:"Tuesday, June 29, 2027" },
  { id:"mahiyan_mehndi", label:"Bride's Mahiyan / Mehndi",   side:"Bride", venue:"Bride's House, Cloverdale",          date:"Monday, June 28, 2027" },
  { id:"jaggo",          label:"Jaggo",                       side:"Bride", venue:"Bride's House, Cloverdale",          date:"Tuesday, June 29, 2027" },
  { id:"choora",         label:"Choora",                      side:"Bride", venue:"Bride's House, Cloverdale",          date:"Wednesday, June 30, 2027" },
  { id:"bakhra",         label:"Bakhra Party",                side:"Groom", venue:"Heer Family House, Vancouver",       date:"Saturday, June 26, 2027" },
  { id:"mahiyan_jaggo",  label:"Groom's Mahiyan / Jaggo",     side:"Groom", venue:"Heer Family House, Vancouver",       date:"Sunday, June 27, 2027" },
  { id:"wedding",        label:"Wedding Day",                 side:"Joint", venue:"Dukh Nivaran Gurdwara, Surrey",      date:"Thursday, July 1, 2027" },
  { id:"reception",      label:"Reception",                   side:"Joint", venue:"Fraserview Banquet Hall, Vancouver", date:"Friday, July 2, 2027" },
  { id:"dayafter",       label:"Day-After Lunch",             side:"Joint", venue:"Bride's House, Cloverdale",          date:"Sunday, July 4, 2027" },
];
const BRIDE_EVENT_IDS = ["chunni","mahiyan_mehndi","jaggo","choora","wedding","reception","dayafter"];
const GROOM_EVENT_IDS = ["chunni","bakhra","mahiyan_jaggo","wedding","reception","dayafter"];

const VENDOR_CATEGORIES_LIST = [
  { cat:"Wedding Planner",     name:"Wedding Planner / Coordinator",         venue:"",                                    notes:"Highly recommended for 500+ guest weddings" },
  { cat:"Photography",         name:"Photographer",                          venue:"",                                    notes:"Book 12+ months early – South Asian photographers fill fast" },
  { cat:"Photography",         name:"Drone Videography",                     venue:"",                                    notes:"Check Gurdwara drone permissions first" },
  { cat:"Photography",         name:"Photo Booth",                           venue:"",                                    notes:"Reception" },
  { cat:"Video",               name:"Videographer / Cinematographer",        venue:"",                                    notes:"" },
  { cat:"Wedding Decor",       name:"Mandap / Palki Decoration",             venue:"",                                    notes:"Confirm what is permitted at Gurdwara" },
  { cat:"Wedding Decor",       name:"Pre-Wedding Decor (Mehndi / Jaggo)",    venue:"",                                    notes:"Stage, backdrop, props" },
  { cat:"Wedding Decor",       name:"Lighting & Draping",                    venue:"",                                    notes:"" },
  { cat:"Reception Decor",     name:"Decor & Florals (Reception)",           venue:"Fraserview Banquet Hall, Vancouver",  notes:"" },
  { cat:"Wedding Venue",       name:"Gurdwara / Ceremony Venue",             venue:"Dukh Nivaran Gurdwara, Surrey",       notes:"Wedding Day – July 1, 2027" },
  { cat:"Wedding Venue",       name:"Pre-Wedding Venue (Bride's House)",     venue:"Bride's House, Cloverdale",           notes:"Chunni, Mehndi, Jaggo, Choora, Day-After Lunch" },
  { cat:"Wedding Venue",       name:"Pre-Wedding Venue (Groom's House)",     venue:"Heer Family House, Vancouver",        notes:"Bakhra Party, Mahiyan/Jaggo" },
  { cat:"Reception Venue",     name:"Reception Venue",                       venue:"Fraserview Banquet Hall, Vancouver",  notes:"Reception – July 2, 2027" },
  { cat:"Wedding Caterers",    name:"Outside Caterer (Langar / Ceremony)",   venue:"",                                    notes:"Gurdwara langar requirements" },
  { cat:"Wedding Caterers",    name:"Pre-Wedding Event Catering",            venue:"",                                    notes:"Mehndi, Jaggo, Bakhra, Chunni" },
  { cat:"Wedding Caterers",    name:"Mithai & Sweets Shop",                  venue:"",                                    notes:"Shagun boxes, barfi, ladoo etc." },
  { cat:"Wedding Makeup & Hair",name:"Bridal Hair & Makeup",                 venue:"",                                    notes:"Book 12+ months in advance" },
  { cat:"Wedding Makeup & Hair",name:"Bridal Party Hair & Makeup",           venue:"",                                    notes:"" },
  { cat:"Mehndi Artist",       name:"Mehndi Artist (Bride)",                 venue:"",                                    notes:"Full bridal mehndi – hands and feet" },
  { cat:"Mehndi Artist",       name:"Mehndi Artist (Guests)",                venue:"",                                    notes:"Separate artist for guest mehndi at event" },
  { cat:"DJ",                  name:"DJ",                                    venue:"",                                    notes:"Reception and/or Mehndi/Jaggo" },
  { cat:"DJ",                  name:"Dhol Players",                          venue:"",                                    notes:"Baraat, Jaggo, Choora – book at least 2" },
  { cat:"DJ",                  name:"Live Band / Bollywood Singers",         venue:"",                                    notes:"Reception entertainment" },
  { cat:"DJ",                  name:"MC / Reception Host",                   venue:"",                                    notes:"Program coordinator" },
  { cat:"DJ",                  name:"Bhangra Dancers",                       venue:"",                                    notes:"Reception performance" },
  { cat:"Reception Caterers",  name:"Reception Caterer",                     venue:"Fraserview Banquet Hall, Vancouver",  notes:"Buffet style; confirm veg/non-veg ratio" },
  { cat:"Reception Caterers",  name:"Bar / Bartending Service",              venue:"",                                    notes:"Confirm venue corkage policy" },
  { cat:"Reception Caterers",  name:"Midnight Snack (Pizza / McDonald's)",   venue:"",                                    notes:"Assign someone to order – after midnight" },
  { cat:"Cake",                name:"Wedding Cake / Dessert Table",          venue:"",                                    notes:"Reception" },
  { cat:"Hotel",               name:"Hotel Room Block (Guests)",             venue:"",                                    notes:"Out-of-town guests; negotiate group rate" },
  { cat:"Hotel",               name:"Bridal Suite / Couple's Hotel",         venue:"",                                    notes:"Have bags packed, reception outfit, emergency kit, steamer" },
  { cat:"Bride Outfit",        name:"Bridal Lehenga & Outfits Boutique",     venue:"",                                    notes:"Multiple events – Chunni, Mehndi, Choora, Wedding, Reception" },
  { cat:"Bride Outfit",        name:"Choora (Bridal Bangles)",               venue:"",                                    notes:"Traditionally given by mama (maternal uncle)" },
  { cat:"Bride Outfit",        name:"Kalire",                                venue:"",                                    notes:"" },
  { cat:"Bride Jewelery",      name:"Bridal Jewellery (Rental or Purchase)", venue:"",                                    notes:"" },
  { cat:"Groom Outfit",        name:"Groom's Sherwani & Suits",              venue:"",                                    notes:"Multiple events" },
  { cat:"Groom Outfit",        name:"Turban Tier / Pagh Tier",               venue:"",                                    notes:"Arrange turban tier to come to groom's home morning of wedding" },
  { cat:"Logistics",           name:"Transportation / Limo / Doli Car",      venue:"",                                    notes:"Bridal car, baraat vehicles" },
  { cat:"Logistics",           name:"Car Rentals",                           venue:"",                                    notes:"For family and VIP guests" },
  { cat:"Logistics",           name:"Tent Rental",                           venue:"",                                    notes:"For outdoor events at family homes" },
  { cat:"Logistics",           name:"Security",                              venue:"",                                    notes:"Reception – 500+ guests" },
  { cat:"Logistics",           name:"Stationery & Invitations",              venue:"",                                    notes:"Digital + printed; Punjabi + English" },
  { cat:"Priest / Granthi",   name:"Granthi / Singh Sahib (Anand Karaj)",   venue:"Dukh Nivaran Gurdwara, Surrey",       notes:"Confirm with Gurdwara – may be provided" },
];

const BUDGET_CATEGORIES = [
  "Wedding Planner / Coordinator","Ceremony & Venues","Reception Venue",
  "Catering (Ceremony)","Catering (Reception)","Bar & Beverages","Midnight Snack",
  "Decor & Florals (Wedding)","Decor & Florals (Reception)",
  "Photography","Videography","Photo Booth","Drone",
  "Music & Entertainment (DJ / MC / Band / Bhangra)","Dhol Players",
  "Clothing & Jewellery (Bride)","Clothing & Jewellery (Groom)",
  "Hair & Makeup","Mehndi","Wedding Cake / Dessert",
  "Invitations & Stationery","Transportation & Car Rentals","Tent Rentals",
  "Accommodation (Guests)","Accommodation (Couple)","Priest / Granthi",
  "Favours & Gifts","Security","Miscellaneous",
];

// Default wedding day timeline (from Manpreet's spreadsheet, adapted for Paul & Mini)
const DEFAULT_WEDDING_TIMELINE = [
  { id:"wt1",  time:"TBD",          action:"Bride Wake-up",                    details:"",                                             notes:"",                                                category:"morning" },
  { id:"wt2",  time:"TBD",          action:"Hair & Makeup Artist Arrives",     details:"Bride's House, Cloverdale",                    notes:"",                                                category:"morning" },
  { id:"wt3",  time:"TBD",          action:"Groom Wake-up",                    details:"",                                             notes:"",                                                category:"morning" },
  { id:"wt4",  time:"TBD",          action:"Turban Tier Arrives at Groom's Home", details:"Heer Family House, Vancouver",             notes:"",                                                category:"morning" },
  { id:"wt5",  time:"TBD",          action:"Groomsmen Arrive",                 details:"",                                             notes:"",                                                category:"morning" },
  { id:"wt6",  time:"TBD",          action:"Bridesmaids Arrive",               details:"",                                             notes:"",                                                category:"morning" },
  { id:"wt7",  time:"TBD",          action:"Family / Friends Arrive at Groom's Residence", details:"Heer Family House, Vancouver",   notes:"",                                                category:"morning" },
  { id:"wt8",  time:"TBD",          action:"Family / Friends Arrive at Bride's Residence", details:"Bride's House, Cloverdale",      notes:"",                                                category:"morning" },
  { id:"wt9",  time:"TBD",          action:"Photo / Video with Immediate Family", details:"Both residences",                          notes:"",                                                category:"morning" },
  { id:"wt10", time:"TBD",          action:"Transportation Arrives at Groom's Residence", details:"",                                notes:"",                                                category:"morning" },
  { id:"wt11", time:"TBD",          action:"Families Leave Bride's Residence", details:"Bride's House, Cloverdale",                   notes:"",                                                category:"morning" },
  { id:"wt12", time:"TBD",          action:"Families Leave Groom's Residence", details:"Heer Family House, Vancouver",               notes:"",                                                category:"morning" },
  { id:"wt13", time:"9:00 AM",      action:"Bride Arrives at Gurdwara (Back Door)", details:"Dukh Nivaran Gurdwara, Surrey",         notes:"Bridesmaids escort her to bride's room",          category:"ceremony" },
  { id:"wt14", time:"9:15 AM",      action:"Groom Arrives at Gurdwara",        details:"Dukh Nivaran Gurdwara, Surrey",              notes:"",                                                category:"ceremony" },
  { id:"wt15", time:"9:20 AM",      action:"Baraat Begins",                    details:"",                                             notes:"Ensure Granthi is ready for Ardaas & Milni",      category:"ceremony" },
  { id:"wt16", time:"9:30 AM",      action:"Ardaas & Milni Begin",             details:"",                                             notes:"Who is announcing the milni list? Confirm names",  category:"ceremony" },
  { id:"wt17", time:"10:00 AM",     action:"Guests Head in for Breakfast / Langar", details:"",                                      notes:"",                                                category:"ceremony" },
  { id:"wt18", time:"10:25 AM",     action:"Advise Groom to Freshen Up",       details:"Ask family to head upstairs",                 notes:"",                                                category:"ceremony" },
  { id:"wt19", time:"10:30 AM",     action:"Guests Enter the Temple",          details:"",                                             notes:"",                                                category:"ceremony" },
  { id:"wt20", time:"10:45 AM",     action:"Bride Prepares to Enter Temple",   details:"",                                             notes:"Kalgi removal outside temple – who removes it?",  category:"ceremony" },
  { id:"wt21", time:"10:45 AM",     action:"Groom Enters Temple",              details:"Procession: Groomsmen, Parents with Groom",   notes:"Everyone else takes a seat",                      category:"ceremony" },
  { id:"wt22", time:"11:00 AM",     action:"Bride Enters Temple / Walks Down Aisle", details:"Procession: Bridesmaids, Parents with Bride", notes:"Who helps bride with lehenga?",          category:"ceremony" },
  { id:"wt23", time:"11:05 AM",     action:"Wedding Ceremony Officially Begins", details:"",                                          notes:"",                                                category:"ceremony" },
  { id:"wt24", time:"11:15 AM",     action:"Laavan Ceremony Begins",           details:"",                                             notes:"Are brothers helping bride around? Confirm order. Couple sitting or standing during Laavan?", category:"ceremony" },
  { id:"wt25", time:"11:40 AM",     action:"Laavan Ceremony Complete",         details:"Bride & Groom complete 4 Laavan",             notes:"",                                                category:"ceremony" },
  { id:"wt26", time:"11:50 AM",     action:"Prayers",                          details:"",                                             notes:"",                                                category:"ceremony" },
  { id:"wt27", time:"12:00 PM",     action:"Wedding Ceremony Complete",        details:"",                                             notes:"",                                                category:"ceremony" },
  { id:"wt28", time:"12:20 PM",     action:"Family Shagun",                    details:"Parents in Main Temple / guests in front of backdrop", notes:"",                                      category:"photos" },
  { id:"wt29", time:"1:30 PM",      action:"Lunch for Bride & Groom",          details:"",                                             notes:"",                                                category:"photos" },
  { id:"wt30", time:"1:45 PM",      action:"Family Photos Outside Temple",     details:"",                                             notes:"",                                                category:"photos" },
  { id:"wt31", time:"2:15 PM",      action:"Head for Wedding Photoshoot",      details:"Location: TBD",                               notes:"",                                                category:"photos" },
  { id:"wt32", time:"2:45 PM",      action:"Arrive at Photoshoot Location",    details:"",                                             notes:"",                                                category:"photos" },
  { id:"wt33", time:"5:00 PM",      action:"Photos Complete",                  details:"",                                             notes:"",                                                category:"photos" },
  { id:"wt34", time:"5:30 PM",      action:"Arrive at Bride's Home",           details:"Bride's House, Cloverdale",                   notes:"",                                                category:"doli" },
  { id:"wt35", time:"6:00 PM",      action:"Doli Ceremony",                    details:"",                                             notes:"",                                                category:"doli" },
  { id:"wt36", time:"6:30 PM",      action:"Arrive at Groom's Residence",      details:"Heer Family House, Vancouver – Shagun & Ceremonies & Dinner", notes:"",                              category:"doli" },
  { id:"wt37", time:"9:00 PM",      action:"Couple Head to Hotel",             details:"",                                             notes:"Have bags packed, reception outfit, emergency kit, steamer", category:"doli" },
];

const DEFAULT_RECEPTION_TIMELINE = [
  { id:"rt1",  time:"TBD",          action:"Bride Wake-up",                    details:"",                                             notes:"",                                                category:"prep" },
  { id:"rt2",  time:"TBD",          action:"Makeup & Hair",                    details:"Location: TBD",                               notes:"",                                                category:"prep" },
  { id:"rt3",  time:"TBD",          action:"Makeup & Hair Complete",           details:"",                                             notes:"",                                                category:"prep" },
  { id:"rt4",  time:"4:30 PM",      action:"Head to Reception Venue",          details:"Fraserview Banquet Hall, Vancouver",           notes:"",                                                category:"arrival" },
  { id:"rt5",  time:"5:00 PM",      action:"Arrive at Venue",                  details:"",                                             notes:"",                                                category:"arrival" },
  { id:"rt6",  time:"5:15 PM",      action:"Groom's & Bride's Family Arrives", details:"Family Photoshoot (30 minutes)",              notes:"",                                                category:"arrival" },
  { id:"rt7",  time:"6:00 PM",      action:"Cocktail Hour",                    details:"",                                             notes:"Bride & Groom attending? Outfit change?",         category:"arrival" },
  { id:"rt8",  time:"6:45 PM",      action:"Wedding Photos Playing on Screens", details:"Give USB to DJ",                             notes:"Take couple away for last photos at this time",   category:"arrival" },
  { id:"rt9",  time:"7:00 PM",      action:"Doors Open – Guests Head Inside",  details:"",                                             notes:"",                                                category:"program" },
  { id:"rt10", time:"7:10 PM",      action:"MC: Bar Closing Announcement (15 min)", details:"",                                       notes:"MC: TBD",                                         category:"program" },
  { id:"rt11", time:"7:20 PM",      action:"Family Entrances",                 details:"1. Groom's Parents  2. Groom's Siblings  3. Bride's Parents  4. Bride's Siblings", notes:"Confirm entrance songs for each family", category:"program" },
  { id:"rt12", time:"7:35 PM",      action:"DJ Announces: Please Welcome Mr. & Mrs. Heer!", details:"",                              notes:"Confirm entrance song",                           category:"program" },
  { id:"rt13", time:"8:00 PM",      action:"Cake Cutting",                     details:"",                                             notes:"",                                                category:"program" },
  { id:"rt14", time:"8:05 PM",      action:"Speech 1 (Groom's Side)",          details:"",                                             notes:"Confirm speaker name",                            category:"program" },
  { id:"rt15", time:"8:15 PM",      action:"Speech 2 (Bride's Side)",          details:"",                                             notes:"Confirm speaker name",                            category:"program" },
  { id:"rt16", time:"8:20 PM",      action:"MC: Open Bar & 10-min Break",      details:"",                                             notes:"",                                                category:"program" },
  { id:"rt17", time:"8:30 PM",      action:"Slideshow",                        details:"Send file to DJ",                             notes:"",                                                category:"program" },
  { id:"rt18", time:"8:35 PM",      action:"Next Day Edit Screening",          details:"",                                             notes:"",                                                category:"program" },
  { id:"rt19", time:"8:45 PM",      action:"Couple's Speech",                  details:"Bride & Groom",                               notes:"",                                                category:"program" },
  { id:"rt20", time:"8:55 PM",      action:"First Dance",                      details:"",                                             notes:"Confirm song",                                    category:"program" },
  { id:"rt21", time:"9:05 PM",      action:"Second Dance (Family & Friends)",  details:"",                                             notes:"Confirm song",                                    category:"program" },
  { id:"rt22", time:"9:15 PM",      action:"Dancing Begins",                   details:"",                                             notes:"",                                                category:"dancing" },
  { id:"rt23", time:"9:15 PM",      action:"Dinner Served",                    details:"",                                             notes:"",                                                category:"dancing" },
  { id:"rt24", time:"10:30 PM",     action:"Photographer & Videographer Leave", details:"",                                            notes:"",                                                category:"dancing" },
  { id:"rt25", time:"11:30 PM",     action:"Midnight Snack",                   details:"Pizza or McDonald's",                         notes:"Assign someone to order – do this in advance",    category:"dancing" },
];

const DEFAULT_CONTACTS = [
  { id:"c1", role:"Bride",              name:"Mini",           number:"",  notes:"" },
  { id:"c2", role:"Groom",             name:"Paul Heer",       number:"",  notes:"" },
  { id:"c3", role:"Bride Contact #1",  name:"",               number:"",  notes:"" },
  { id:"c4", role:"Bride Contact #2",  name:"",               number:"",  notes:"" },
  { id:"c5", role:"Bride Contact #3",  name:"",               number:"",  notes:"" },
  { id:"c6", role:"Groom Contact #1",  name:"Chanchal Singh Heer", number:"", notes:"Father of Groom" },
  { id:"c7", role:"Groom Contact #2",  name:"",               number:"",  notes:"" },
  { id:"c8", role:"Groom Contact #3",  name:"",               number:"",  notes:"" },
  { id:"c9", role:"Wedding Planner",   name:"",               number:"",  notes:"" },
  { id:"c10",role:"Photographer",      name:"",               number:"",  notes:"" },
  { id:"c11",role:"Videographer",      name:"",               number:"",  notes:"" },
  { id:"c12",role:"DJ",               name:"",               number:"",  notes:"" },
  { id:"c13",role:"MC",               name:"",               number:"",  notes:"" },
  { id:"c14",role:"Hair & Makeup",     name:"",               number:"",  notes:"" },
  { id:"c15",role:"Mehndi Artist",     name:"",               number:"",  notes:"" },
  { id:"c16",role:"Caterer",           name:"",               number:"",  notes:"" },
  { id:"c17",role:"Decor",             name:"",               number:"",  notes:"" },
  { id:"c18",role:"Granthi",           name:"",               number:"",  notes:"Dukh Nivaran Gurdwara" },
  { id:"c19",role:"Transportation",    name:"",               number:"",  notes:"" },
  { id:"c20",role:"Dhol Players",      name:"",               number:"",  notes:"" },
];

const DEFAULT_GUESTS = [
  { id:"g1", name:"Chanchal Singh Heer",  side:"Groom", phone:"", events:{chunni:true,mahiyan_jaggo:true,wedding:true,reception:true,dayafter:true} },
  { id:"g2", name:"Jhalman Singh Heer",   side:"Groom", phone:"", events:{wedding:true,reception:true,dayafter:true} },
  { id:"g3", name:"Bhagwant Kaur Heer",   side:"Groom", phone:"", events:{wedding:true,reception:true,dayafter:true} },
  { id:"g4", name:"Sample Bride Guest",   side:"Bride", phone:"", events:{chunni:true,mahiyan_mehndi:true,jaggo:true,choora:true,wedding:true,reception:true,dayafter:true} },
];

const DEFAULT_BUDGET = BUDGET_CATEGORIES.map((cat, i) => ({ id:`b${i+1}`, category:cat, budgeted:"", paid:"", vendor:"", notes:"" }));
const DEFAULT_VENDORS = VENDOR_CATEGORIES_LIST.map((v, i) => ({ id:`v${i+1}`, category:v.cat, name:v.name, contact:"", phone:"", ig:"", price:"", booked:false, venue:v.venue, notes:v.notes }));
const DEFAULT_OUTFITS = EVENTS.map((ev, i) => ({ id:`o${i+1}`, event:ev.label, brideOutfit:"", brideColour:"", groomOutfit:"", groomColour:"", notes:"" }));

const DEFAULT_TODOS = [
  { id:"t1",  task:"Confirm Dukh Nivaran Gurdwara booking for July 1",        done:false, priority:"High",   assignee:"Both" },
  { id:"t2",  task:"Confirm Fraserview Banquet Hall for July 2 reception",    done:false, priority:"High",   assignee:"Both" },
  { id:"t3",  task:"Set overall budget",                                       done:false, priority:"High",   assignee:"Both" },
  { id:"t4",  task:"Finalize master guest list",                               done:false, priority:"High",   assignee:"Both" },
  { id:"t5",  task:"Book photographer & videographer",                         done:false, priority:"High",   assignee:"Both" },
  { id:"t6",  task:"Book reception caterer",                                   done:false, priority:"High",   assignee:"Both" },
  { id:"t7",  task:"Confirm Granthi / Singh Sahib at Dukh Nivaran",           done:false, priority:"High",   assignee:"Both" },
  { id:"t8",  task:"Order bridal lehenga (Wedding Day)",                       done:false, priority:"High",   assignee:"Mini" },
  { id:"t9",  task:"Order groom's sherwani (Wedding Day)",                     done:false, priority:"High",   assignee:"Paul" },
  { id:"t10", task:"Book bridal hair & makeup artist",                         done:false, priority:"High",   assignee:"Mini" },
  { id:"t11", task:"Book DJ for reception",                                    done:false, priority:"High",   assignee:"Both" },
  { id:"t12", task:"Book dhol players (Jaggo, Choora, Baraat)",               done:false, priority:"High",   assignee:"Both" },
  { id:"t13", task:"Book turban tier for groom's wedding morning",            done:false, priority:"High",   assignee:"Paul" },
  { id:"t14", task:"Arrange milni list and who announces it",                  done:false, priority:"High",   assignee:"Both" },
  { id:"t15", task:"Confirm who removes Kalgi outside temple",                done:false, priority:"Medium", assignee:"Both" },
  { id:"t16", task:"Confirm who helps bride with lehenga walking down aisle", done:false, priority:"Medium", assignee:"Mini" },
  { id:"t17", task:"Confirm if brothers helping bride during Laavan and order", done:false, priority:"Medium", assignee:"Both" },
  { id:"t18", task:"Confirm couple sitting or standing during Laavan",        done:false, priority:"Medium", assignee:"Both" },
  { id:"t19", task:"Book tent rental for pre-wedding events",                  done:false, priority:"Medium", assignee:"Both" },
  { id:"t20", task:"Book mehndi artist (bridal)",                              done:false, priority:"Medium", assignee:"Mini" },
  { id:"t21", task:"Book mehndi artist (guests)",                              done:false, priority:"Medium", assignee:"Mini" },
  { id:"t22", task:"Plan Jaggo program & performers",                          done:false, priority:"Medium", assignee:"Both" },
  { id:"t23", task:"Plan Bakhra Party at Heer Family House",                   done:false, priority:"Medium", assignee:"Paul" },
  { id:"t24", task:"Send save the dates",                                       done:false, priority:"Medium", assignee:"Both" },
  { id:"t25", task:"Send formal invitations",                                  done:false, priority:"Medium", assignee:"Both" },
  { id:"t26", task:"Book hotel room block for out-of-town guests",             done:false, priority:"Medium", assignee:"Both" },
  { id:"t27", task:"Book bridal suite / couple's hotel for wedding night",     done:false, priority:"Medium", assignee:"Paul" },
  { id:"t28", task:"Arrange transportation / limo / doli car",                done:false, priority:"Medium", assignee:"Paul" },
  { id:"t29", task:"Confirm catering headcount for reception",                 done:false, priority:"High",   assignee:"Both" },
  { id:"t30", task:"Book MC for reception",                                    done:false, priority:"Medium", assignee:"Both" },
  { id:"t31", task:"Confirm family entrance songs for reception",              done:false, priority:"Medium", assignee:"Both" },
  { id:"t32", task:"Confirm couple's entrance song for reception",             done:false, priority:"Medium", assignee:"Both" },
  { id:"t33", task:"Confirm first dance and second dance songs",               done:false, priority:"Medium", assignee:"Both" },
  { id:"t34", task:"Confirm speeches – who and in what order",                done:false, priority:"Medium", assignee:"Both" },
  { id:"t35", task:"Book bridal jewellery",                                    done:false, priority:"Medium", assignee:"Mini" },
  { id:"t36", task:"Order choora (confirm mama's involvement)",               done:false, priority:"Medium", assignee:"Mini" },
  { id:"t37", task:"Assign someone for midnight snack order (reception)",     done:false, priority:"Low",    assignee:"Both" },
  { id:"t38", task:"Pack emergency kit for wedding night hotel",              done:false, priority:"Low",    assignee:"Both" },
  { id:"t39", task:"Plan day-after lunch at bride's house",                    done:false, priority:"Low",    assignee:"Mini" },
  { id:"t40", task:"Book security for reception",                              done:false, priority:"Low",    assignee:"Paul" },
];

const DEFAULT_TIMELINE = [
  { id:"tl1",  phase:"12+ Months Before",      task:"Lock in wedding dates (July 1–2, 2027)",                        done:true  },
  { id:"tl2",  phase:"12+ Months Before",      task:"Confirm Gurdwara – Dukh Nivaran Gurdwara, Surrey",             done:false },
  { id:"tl3",  phase:"12+ Months Before",      task:"Confirm reception – Fraserview Banquet Hall, Vancouver",        done:false },
  { id:"tl4",  phase:"12+ Months Before",      task:"Set overall budget and divide responsibilities",                done:false },
  { id:"tl5",  phase:"12+ Months Before",      task:"Create master guest list",                                      done:false },
  { id:"tl6",  phase:"9–12 Months Before",     task:"Book photographer and videographer",                            done:false },
  { id:"tl7",  phase:"9–12 Months Before",     task:"Book reception caterer",                                        done:false },
  { id:"tl8",  phase:"9–12 Months Before",     task:"Book DJ, dhol players, MC, entertainment",                     done:false },
  { id:"tl9",  phase:"9–12 Months Before",     task:"Begin outfit shopping – bridal lehenga, groom's sherwani",     done:false },
  { id:"tl10", phase:"9–12 Months Before",     task:"Book bridal hair & makeup artist",                             done:false },
  { id:"tl11", phase:"6–9 Months Before",      task:"Send save the dates",                                          done:false },
  { id:"tl12", phase:"6–9 Months Before",      task:"Book mehndi artist (bridal + guests)",                         done:false },
  { id:"tl13", phase:"6–9 Months Before",      task:"Plan all pre-wedding events",                                  done:false },
  { id:"tl14", phase:"6–9 Months Before",      task:"Book decor & florals",                                         done:false },
  { id:"tl15", phase:"6–9 Months Before",      task:"Book tent rental for family home events",                      done:false },
  { id:"tl16", phase:"3–6 Months Before",      task:"Send formal invitations",                                      done:false },
  { id:"tl17", phase:"3–6 Months Before",      task:"Confirm all vendor bookings",                                  done:false },
  { id:"tl18", phase:"3–6 Months Before",      task:"Book hotel room block for out-of-town guests",                done:false },
  { id:"tl19", phase:"3–6 Months Before",      task:"Book bridal suite / couple's hotel for wedding night",        done:false },
  { id:"tl20", phase:"3–6 Months Before",      task:"Book car rentals and transportation / doli car / limo",       done:false },
  { id:"tl21", phase:"1–3 Months Before",      task:"Confirm catering headcounts",                                  done:false },
  { id:"tl22", phase:"1–3 Months Before",      task:"Confirm all vendor logistics and schedules",                   done:false },
  { id:"tl23", phase:"1–3 Months Before",      task:"Final outfit fittings",                                        done:false },
  { id:"tl24", phase:"1–3 Months Before",      task:"Confirm milni list and who announces",                        done:false },
  { id:"tl25", phase:"1–3 Months Before",      task:"Confirm reception program order (speeches, dances, slideshow)", done:false },
  { id:"tl26", phase:"2–4 Weeks Before",       task:"Final dress fittings for all events",                         done:false },
  { id:"tl27", phase:"2–4 Weeks Before",       task:"Confirm day-of schedules with all vendors",                   done:false },
  { id:"tl28", phase:"2–4 Weeks Before",       task:"Delegate day-of coordination roles to family/friends",        done:false },
  { id:"tl29", phase:"Week Of",                task:"Prepare vendor payments and shagun envelopes",                done:false },
  { id:"tl30", phase:"Week Of",                task:"Pack emergency kit and wedding night hotel bags",             done:false },
  { id:"tl31", phase:"Week Of",                task:"Give wedding photo USB to DJ",                                done:false },
  { id:"tl32", phase:"Week Of",                task:"Assign midnight snack person for reception",                   done:false },
  { id:"tl33", phase:"Wedding Day (July 1)",   task:"Anand Karaj – Dukh Nivaran Gurdwara, Surrey",                 done:false },
  { id:"tl34", phase:"Reception Day (July 2)", task:"Reception – Fraserview Banquet Hall, Vancouver",              done:false },
  { id:"tl35", phase:"Day After (July 4)",     task:"Day-after lunch at bride's house, Cloverdale",                done:false },
];

// ─────────────────────────────────────────────────────────────────────────────
// SUPABASE SYNC HOOK
// ─────────────────────────────────────────────────────────────────────────────
function useSupabaseData(tableName, defaultValue) {
  const [data, setData] = useState(defaultValue);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const { data: rows, error } = await supabase
          .from(tableName).select("payload").eq("key","main").single();
        if (!error && rows?.payload) setData(rows.payload);
      } catch {}
      finally { setLoaded(true); }
    }
    load();
  }, [tableName]);

  useEffect(() => {
    if (!loaded) return;
    const channel = supabase.channel(`rt-${tableName}`)
      .on("postgres_changes",{ event:"UPDATE", schema:"public", table:tableName, filter:"key=eq.main" },
        (payload) => { if (payload.new?.payload) setData(payload.new.payload); })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [tableName, loaded]);

  const save = useCallback((updater) => {
    setData(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        setSyncing(true);
        try { await supabase.from(tableName).upsert({ key:"main", payload:next }); } catch {}
        setSyncing(false);
      }, 800);
      return next;
    });
  }, [tableName]);

  return [data, save, syncing];
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{
    --gold:#C8922A;--gold-light:#E8B84B;--gold-pale:#FDF4E3;
    --burgundy:#7B1C3A;--burgundy-light:#A83255;
    --ivory:#FEFAF2;--charcoal:#2A2118;--mid:#6B5744;
    --border:#E5D5B0;--card:#FFFFFF;
    --success:#3D7A5A;--danger:#C0392B;--warn:#D4870A;
    --groom-color:#1A3A5C;--groom-bg:#E3EDF9;
    --joint-color:#4A1A6B;--joint-bg:#EFE8F5;
  }
  html,body{height:100%;}
  body{font-family:'DM Sans',sans-serif;background:var(--ivory);color:var(--charcoal);font-size:14px;line-height:1.5;}
  .app{min-height:100vh;display:flex;flex-direction:column;}

  .header{background:var(--burgundy);background-image:repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(200,146,42,0.07) 10px,rgba(200,146,42,0.07) 20px);color:white;padding:16px 24px 12px;text-align:center;position:sticky;top:0;z-index:100;box-shadow:0 2px 12px rgba(123,28,58,0.4);}
  .header-title{font-family:'Cormorant Garamond',serif;font-size:clamp(20px,5vw,32px);font-weight:600;letter-spacing:0.04em;color:var(--gold-light);line-height:1.1;}
  .header-sub{font-size:11px;color:rgba(255,255,255,0.6);letter-spacing:0.12em;text-transform:uppercase;margin-top:2px;}
  .header-venues{font-size:10px;color:rgba(255,255,255,0.45);margin-top:2px;}
  .header-sync{font-size:10px;margin-top:3px;}
  .sync-live{color:#6EE7A0;} .sync-saving{color:#FCD34D;} .sync-offline{color:rgba(255,255,255,0.35);}

  .nav{background:var(--charcoal);display:flex;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-bottom:2px solid var(--gold);}
  .nav::-webkit-scrollbar{display:none;}
  .nav-btn{background:none;border:none;color:rgba(255,255,255,0.5);padding:10px 14px;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:0.06em;text-transform:uppercase;cursor:pointer;white-space:nowrap;transition:all 0.2s;border-bottom:3px solid transparent;flex-shrink:0;}
  .nav-btn:hover{color:var(--gold-light);}
  .nav-btn.active{color:var(--gold-light);border-bottom-color:var(--gold);background:rgba(200,146,42,0.08);}

  .content{flex:1;padding:16px;max-width:1400px;margin:0 auto;width:100%;}

  .card{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:16px;box-shadow:0 1px 4px rgba(42,33,24,0.06);}
  .card-title{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600;color:var(--burgundy);margin-bottom:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}

  .stats-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-bottom:16px;}
  .stat-card{background:var(--gold-pale);border:1px solid var(--border);border-radius:8px;padding:12px;text-align:center;}
  .stat-num{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;color:var(--burgundy);line-height:1;}
  .stat-label{font-size:11px;color:var(--mid);margin-top:4px;}

  .event-bar{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:6px;margin-bottom:5px;border:1px solid var(--border);}
  .event-bar-bride{background:#FDF0F4;} .event-bar-groom{background:#EFF4FC;} .event-bar-joint{background:#F3EDF8;}
  .event-bar-name{flex:1;font-weight:500;font-size:13px;}
  .event-bar-venue{font-size:10px;color:var(--mid);}
  .event-bar-count{background:var(--burgundy);color:white;font-size:11px;font-weight:600;padding:2px 8px;border-radius:12px;min-width:34px;text-align:center;}
  .side-pill{font-size:10px;padding:2px 7px;border-radius:10px;font-weight:600;white-space:nowrap;}
  .side-bride{background:#F9E4EE;color:var(--burgundy);} .side-groom{background:var(--groom-bg);color:var(--groom-color);} .side-joint{background:var(--joint-bg);color:var(--joint-color);}

  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
  @media(max-width:640px){.two-col{grid-template-columns:1fr;}}

  .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;}
  table{width:100%;border-collapse:collapse;min-width:400px;}
  th{background:var(--burgundy);color:white;padding:8px 10px;text-align:left;font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;white-space:nowrap;}
  td{padding:7px 10px;border-bottom:1px solid var(--border);font-size:13px;vertical-align:middle;}
  tr:hover td{background:var(--gold-pale);}
  tr:last-child td{border-bottom:none;}

  input[type="text"],input[type="number"],input[type="tel"],input[type="date"],select{width:100%;border:1px solid var(--border);border-radius:5px;padding:5px 8px;font-family:'DM Sans',sans-serif;font-size:13px;color:var(--charcoal);background:var(--ivory);outline:none;transition:border-color 0.2s;}
  input:focus,select:focus{border-color:var(--gold);background:white;}
  input[type="checkbox"]{width:16px;height:16px;accent-color:var(--burgundy);cursor:pointer;}

  .btn{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:6px;border:none;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;letter-spacing:0.04em;}
  .btn-primary{background:var(--burgundy);color:white;} .btn-primary:hover{background:var(--burgundy-light);}
  .btn-gold{background:var(--gold);color:white;} .btn-gold:hover{background:var(--gold-light);color:var(--charcoal);}
  .btn-ghost{background:transparent;color:var(--mid);border:1px solid var(--border);} .btn-ghost:hover{background:var(--gold-pale);}
  .btn-danger{background:var(--danger);color:white;} .btn-sm{padding:4px 10px;font-size:11px;}

  .filter-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center;}
  .filter-row input[type="text"]{max-width:220px;flex:1;}
  .filter-row select{max-width:160px;}
  .section-header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;}

  .progress-bar{height:6px;background:var(--border);border-radius:3px;overflow:hidden;}
  .progress-fill{height:100%;background:linear-gradient(90deg,var(--gold),var(--burgundy-light));border-radius:3px;transition:width 0.4s;}

  .phase-header{background:var(--gold-pale);border-left:3px solid var(--gold);padding:6px 12px;font-family:'Cormorant Garamond',serif;font-size:16px;font-weight:600;color:var(--burgundy);margin:12px 0 6px;border-radius:0 6px 6px 0;}
  .badge{display:inline-block;background:var(--gold);color:white;font-size:10px;font-weight:700;padding:1px 6px;border-radius:8px;margin-left:4px;vertical-align:middle;}
  .empty-state{text-align:center;color:var(--mid);padding:28px 16px;font-style:italic;}
  .venue-chip{display:inline-flex;align-items:center;gap:4px;background:var(--gold-pale);border:1px solid var(--border);border-radius:20px;padding:2px 10px;font-size:11px;color:var(--mid);}
  .cat-header{background:linear-gradient(135deg,var(--burgundy),var(--burgundy-light));color:white;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;letter-spacing:0.05em;margin:14px 0 6px;}

  /* Day-of timeline styles */
  .timeline-row{display:grid;grid-template-columns:90px 1fr 1fr 1fr;gap:8px;align-items:start;padding:8px 12px;border-radius:6px;margin-bottom:4px;border:1px solid var(--border);background:white;}
  .timeline-row:hover{background:var(--gold-pale);}
  .timeline-row.done{opacity:0.6;background:var(--gold-pale);}
  .timeline-category-morning{border-left:3px solid #F59E0B;}
  .timeline-category-ceremony{border-left:3px solid var(--burgundy);}
  .timeline-category-photos{border-left:3px solid #7C3AED;}
  .timeline-category-doli{border-left:3px solid var(--gold);}
  .timeline-category-prep{border-left:3px solid #F59E0B;}
  .timeline-category-arrival{border-left:3px solid #3B82F6;}
  .timeline-category-program{border-left:3px solid var(--burgundy);}
  .timeline-category-dancing{border-left:3px solid var(--gold);}
  .timeline-time{font-weight:600;font-size:12px;color:var(--burgundy);white-space:nowrap;}
  .cat-legend{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;}
  .cat-dot{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--mid);}
  .dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}

  @media(max-width:640px){
    .timeline-row{grid-template-columns:70px 1fr;}
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
let _id = 500;
const uid = () => `x${++_id}`;
const fmt = n => (!n && n!==0) ? "" : Number(n).toLocaleString("en-CA",{style:"currency",currency:"CAD",maximumFractionDigits:0});
function SidePill({side}){const cls=side==="Bride"?"side-bride":side==="Groom"?"side-groom":"side-joint";return <span className={`side-pill ${cls}`}>{side}</span>;}

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW
// ─────────────────────────────────────────────────────────────────────────────
function OverviewTab({guests,todos,budget,vendors}){
  const totalGuests=guests.length,brideGuests=guests.filter(g=>g.side==="Bride").length,groomGuests=guests.filter(g=>g.side==="Groom").length;
  const doneTodos=todos.filter(t=>t.done).length,bookedVendors=vendors.filter(v=>v.booked).length;
  const totalBudgeted=budget.reduce((s,r)=>s+(parseFloat(r.budgeted)||0),0);
  const totalPaid=budget.reduce((s,r)=>s+(parseFloat(r.paid)||0),0);
  return(
    <div>
      <div className="card">
        <div className="card-title">✦ Mini & Paul Heer — Wedding Weekend</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
          <span className="venue-chip">🛕 Anand Karaj · Dukh Nivaran Gurdwara, Surrey · July 1, 2027</span>
          <span className="venue-chip">🎉 Reception · Fraserview Banquet Hall, Vancouver · July 2, 2027</span>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-num">{totalGuests}</div><div className="stat-label">Total Guests</div></div>
          <div className="stat-card"><div className="stat-num">{brideGuests}</div><div className="stat-label">Bride's Side</div></div>
          <div className="stat-card"><div className="stat-num">{groomGuests}</div><div className="stat-label">Groom's Side</div></div>
          <div className="stat-card"><div className="stat-num">{doneTodos}/{todos.length}</div><div className="stat-label">Tasks Done</div></div>
          <div className="stat-card"><div className="stat-num">{bookedVendors}/{vendors.length}</div><div className="stat-label">Vendors Booked</div></div>
          <div className="stat-card"><div className="stat-num" style={{fontSize:18}}>{totalBudgeted?fmt(totalBudgeted):"—"}</div><div className="stat-label">Total Budget</div></div>
          <div className="stat-card"><div className="stat-num" style={{fontSize:18,color:"var(--success)"}}>{totalPaid?fmt(totalPaid):"—"}</div><div className="stat-label">Paid</div></div>
        </div>
        <div className="progress-bar" style={{height:8}}><div className="progress-fill" style={{width:`${todos.length?(doneTodos/todos.length)*100:0}%`}}/></div>
        <div style={{fontSize:11,color:"var(--mid)",marginTop:4}}>Planning progress: {todos.length?Math.round((doneTodos/todos.length)*100):0}% complete</div>
      </div>
      <div style={{background:"var(--gold-pale)",border:"1px solid var(--border)",borderRadius:10,padding:14,marginBottom:16}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:16,fontWeight:600,color:"var(--burgundy)",marginBottom:10}}>📅 Wedding Week at a Glance</div>
        {[
          {date:"Sat June 26",event:"Bakhra Party",venue:"Heer Family House, Vancouver",side:"Groom"},
          {date:"Sun June 27",event:"Groom's Mahiyan / Jaggo",venue:"Heer Family House, Vancouver",side:"Groom"},
          {date:"Mon June 28",event:"Bride's Mahiyan / Mehndi",venue:"Bride's House, Cloverdale",side:"Bride"},
          {date:"Tue June 29",event:"Chunni Ceremony & Jaggo",venue:"Bride's House, Cloverdale",side:"Joint"},
          {date:"Wed June 30",event:"Choora",venue:"Bride's House, Cloverdale",side:"Bride"},
          {date:"Thu July 1",event:"🛕 Wedding Day (Anand Karaj)",venue:"Dukh Nivaran Gurdwara, Surrey",side:"Joint"},
          {date:"Fri July 2",event:"🎉 Reception",venue:"Fraserview Banquet Hall, Vancouver",side:"Joint"},
          {date:"Sat July 3",event:"Rest Day",venue:"",side:""},
          {date:"Sun July 4",event:"Day-After Lunch",venue:"Bride's House, Cloverdale",side:"Joint"},
        ].map(row=>(
          <div key={row.date} style={{display:"flex",alignItems:"center",gap:10,padding:"5px 0",borderBottom:"1px solid var(--border)"}}>
            <span style={{fontSize:11,fontWeight:600,color:"var(--mid)",minWidth:80,flexShrink:0}}>{row.date}</span>
            <span style={{flex:1,fontSize:13,fontWeight:row.date.includes("July 1")||row.date.includes("July 2")?"600":"400"}}>{row.event}</span>
            {row.venue&&<span style={{fontSize:10,color:"var(--mid)"}}>{row.venue}</span>}
            {row.side&&<SidePill side={row.side}/>}
          </div>
        ))}
      </div>
      <div className="two-col">
        <div className="card">
          <div className="card-title" style={{color:"var(--burgundy-light)"}}>🌸 Events — Mini's Side</div>
          {EVENTS.filter(ev=>BRIDE_EVENT_IDS.includes(ev.id)).map(ev=>{
            const count=guests.filter(g=>g.side==="Bride"&&g.events[ev.id]).length;
            return(<div className={`event-bar event-bar-${ev.side.toLowerCase()}`} key={ev.id}><div style={{flex:1}}><div className="event-bar-name">{ev.label}</div><div className="event-bar-venue">📍{ev.venue} · {ev.date}</div></div><SidePill side={ev.side}/><span className="event-bar-count">{count}</span></div>);
          })}
        </div>
        <div className="card">
          <div className="card-title" style={{color:"var(--groom-color)"}}>🪔 Events — Paul's Side</div>
          {EVENTS.filter(ev=>GROOM_EVENT_IDS.includes(ev.id)).map(ev=>{
            const count=guests.filter(g=>g.side==="Groom"&&g.events[ev.id]).length;
            return(<div className={`event-bar event-bar-${ev.side.toLowerCase()}`} key={ev.id}><div style={{flex:1}}><div className="event-bar-name">{ev.label}</div><div className="event-bar-venue">📍{ev.venue} · {ev.date}</div></div><SidePill side={ev.side}/><span className="event-bar-count">{count}</span></div>);
          })}
        </div>
      </div>
      <div className="card">
        <div className="card-title">⚡ Urgent To-Dos</div>
        {todos.filter(t=>!t.done&&t.priority==="High").slice(0,10).map(t=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:"1px solid var(--border)"}}>
            <span>⚡</span><span style={{flex:1,fontSize:13}}>{t.task}</span>
            <span style={{fontSize:11,color:"var(--mid)",background:"var(--gold-pale)",padding:"1px 7px",borderRadius:10}}>{t.assignee}</span>
          </div>
        ))}
        {todos.filter(t=>!t.done&&t.priority==="High").length===0&&<div className="empty-state">All high-priority tasks done! 🎉</div>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTACTS
// ─────────────────────────────────────────────────────────────────────────────
function ContactsTab({contacts,setContacts}){
  const update=(id,f,v)=>setContacts(p=>p.map(c=>c.id===id?{...c,[f]:v}:c));
  return(
    <div>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{margin:0}}>📞 Contact Directory</div>
          <button className="btn btn-primary btn-sm" onClick={()=>setContacts(p=>[...p,{id:uid(),role:"Other",name:"",number:"",notes:""}])}>+ Add Contact</button>
        </div>
        <p style={{fontSize:12,color:"var(--mid)",marginBottom:12}}>Keep all key contacts here so vendors and family know exactly who to call if you're unavailable on the day.</p>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th style={{minWidth:160}}>Role</th>
              <th style={{minWidth:160}}>Name</th>
              <th style={{minWidth:140}}>Phone Number</th>
              <th style={{minWidth:180}}>Notes</th>
              <th></th>
            </tr></thead>
            <tbody>
              {contacts.map(c=>(
                <tr key={c.id}>
                  <td><input type="text" value={c.role} onChange={e=>update(c.id,"role",e.target.value)}/></td>
                  <td><input type="text" value={c.name} onChange={e=>update(c.id,"name",e.target.value)} placeholder="Full name"/></td>
                  <td><input type="tel" value={c.number} onChange={e=>update(c.id,"number",e.target.value)} placeholder="Phone number"/></td>
                  <td><input type="text" value={c.notes} onChange={e=>update(c.id,"notes",e.target.value)} placeholder="Notes / relationship"/></td>
                  <td><button className="btn btn-danger btn-sm" onClick={()=>setContacts(p=>p.filter(x=>x.id!==c.id))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GUESTS
// ─────────────────────────────────────────────────────────────────────────────
function GuestTab({guests,setGuests}){
  const [search,setSearch]=useState(""),[filterSide,setFilterSide]=useState("All"),[filterEvent,setFilterEvent]=useState("All");
  const [newName,setNewName]=useState(""),[newSide,setNewSide]=useState("Groom"),[newPhone,setNewPhone]=useState("");
  const visibleEvents=useMemo(()=>filterSide==="Bride"?EVENTS.filter(e=>BRIDE_EVENT_IDS.includes(e.id)):filterSide==="Groom"?EVENTS.filter(e=>GROOM_EVENT_IDS.includes(e.id)):EVENTS,[filterSide]);
  const filtered=useMemo(()=>guests.filter(g=>g.name.toLowerCase().includes(search.toLowerCase())&&(filterSide==="All"||g.side===filterSide)&&(filterEvent==="All"||g.events[filterEvent])),[guests,search,filterSide,filterEvent]);
  const addGuest=()=>{if(!newName.trim())return;setGuests(p=>[...p,{id:uid(),name:newName.trim(),side:newSide,phone:newPhone,events:{}}]);setNewName("");setNewPhone("");};
  return(
    <div>
      <div className="card">
        <div className="section-header"><div className="card-title" style={{margin:0}}>👥 Master Guest List <span className="badge">{guests.length}</span></div></div>
        <div className="filter-row">
          <input type="text" placeholder="Search guests..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select value={filterSide} onChange={e=>setFilterSide(e.target.value)}><option value="All">All Sides</option><option value="Bride">Bride's Side</option><option value="Groom">Groom's Side</option></select>
          <select value={filterEvent} onChange={e=>setFilterEvent(e.target.value)}><option value="All">All Events</option>{EVENTS.map(ev=><option key={ev.id} value={ev.id}>{ev.label}</option>)}</select>
        </div>
        <div style={{background:"var(--gold-pale)",border:"1px solid var(--border)",borderRadius:8,padding:12,marginBottom:12}}>
          <div style={{fontWeight:600,fontSize:13,marginBottom:8,color:"var(--burgundy)"}}>+ Add Guest</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"flex-end"}}>
            <div style={{flex:2,minWidth:140}}><input type="text" placeholder="Full name" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addGuest()}/></div>
            <div style={{flex:1,minWidth:100}}><select value={newSide} onChange={e=>setNewSide(e.target.value)}><option value="Groom">Groom's Side</option><option value="Bride">Bride's Side</option></select></div>
            <div style={{flex:1,minWidth:120}}><input type="tel" placeholder="Phone" value={newPhone} onChange={e=>setNewPhone(e.target.value)}/></div>
            <button className="btn btn-primary" onClick={addGuest}>+ Add</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th style={{minWidth:150}}>Name</th><th>Side</th><th style={{minWidth:100}}>Phone</th>
              {visibleEvents.map(ev=><th key={ev.id} style={{minWidth:75,fontSize:9}}>{ev.label}</th>)}
              <th></th>
            </tr></thead>
            <tbody>
              {filtered.length===0&&<tr><td colSpan={visibleEvents.length+4} className="empty-state">No guests found</td></tr>}
              {filtered.map(g=>(
                <tr key={g.id}>
                  <td><input type="text" value={g.name} onChange={e=>setGuests(p=>p.map(x=>x.id===g.id?{...x,name:e.target.value}:x))} style={{minWidth:130}}/></td>
                  <td><select value={g.side} onChange={e=>setGuests(p=>p.map(x=>x.id===g.id?{...x,side:e.target.value}:x))} style={{minWidth:80}}><option value="Groom">Groom</option><option value="Bride">Bride</option></select></td>
                  <td><input type="tel" value={g.phone} onChange={e=>setGuests(p=>p.map(x=>x.id===g.id?{...x,phone:e.target.value}:x))} style={{minWidth:100}}/></td>
                  {visibleEvents.map(ev=><td key={ev.id} style={{textAlign:"center"}}><input type="checkbox" checked={!!g.events[ev.id]} onChange={()=>setGuests(p=>p.map(x=>x.id===g.id?{...x,events:{...x.events,[ev.id]:!x.events[ev.id]}}:x))}/></td>)}
                  <td><button className="btn btn-danger btn-sm" onClick={()=>setGuests(p=>p.filter(x=>x.id!==g.id))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{marginTop:8,fontSize:11,color:"var(--mid)"}}>Showing {filtered.length} of {guests.length} guests</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EVENTS BREAKDOWN
// ─────────────────────────────────────────────────────────────────────────────
function EventsTab({guests}){
  const [activeView,setActiveView]=useState("Bride");
  const eventsToShow=EVENTS.filter(e=>(activeView==="Bride"?BRIDE_EVENT_IDS:GROOM_EVENT_IDS).includes(e.id));
  return(
    <div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        <button className={`btn ${activeView==="Bride"?"btn-primary":"btn-ghost"}`} onClick={()=>setActiveView("Bride")}>🌸 Mini's Events</button>
        <button className={`btn ${activeView==="Groom"?"btn-primary":"btn-ghost"}`} onClick={()=>setActiveView("Groom")}>🪔 Paul's Events</button>
      </div>
      {eventsToShow.map(ev=>{
        const evGuests=guests.filter(g=>g.side===activeView&&g.events[ev.id]);
        return(
          <div className="card" key={ev.id}>
            <div className="section-header">
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                <div className="card-title" style={{margin:0}}>{ev.label} <span className="badge">{evGuests.length} guests</span> <SidePill side={ev.side}/></div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {ev.venue&&<span className="venue-chip">📍 {ev.venue}</span>}
                  {ev.date&&<span className="venue-chip">📅 {ev.date}</span>}
                </div>
              </div>
            </div>
            {evGuests.length===0?<div className="empty-state">No guests assigned yet</div>:
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{evGuests.map(g=><div key={g.id} style={{background:"var(--gold-pale)",border:"1px solid var(--border)",borderRadius:20,padding:"3px 12px",fontSize:12}}>{g.name}</div>)}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DAY-OF TIMELINES
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORY_COLORS = {
  morning:"#F59E0B", ceremony:"#7B1C3A", photos:"#7C3AED", doli:"#C8922A",
  prep:"#F59E0B", arrival:"#3B82F6", program:"#7B1C3A", dancing:"#C8922A",
};
const CATEGORY_LABELS = {
  morning:"Morning Prep", ceremony:"Ceremony", photos:"Photos & Shagun", doli:"Doli / Evening",
  prep:"Morning Prep", arrival:"Arrival", program:"Program", dancing:"Dancing & Dinner",
};

function DayOfTimeline({title,items,setItems,dayKey}){
  const update=(id,f,v)=>setItems(p=>p.map(t=>t.id===id?{...t,[f]:v}:t));
  const phases=[...new Set(items.map(t=>t.category))];
  const done=items.filter(t=>t.done).length;
  const catOptions=dayKey==="wedding"?["morning","ceremony","photos","doli"]:["prep","arrival","program","dancing"];
  return(
    <div className="card">
      <div className="section-header">
        <div className="card-title" style={{margin:0}}>{title} <span className="badge">{done}/{items.length} Done</span></div>
        <button className="btn btn-primary btn-sm" onClick={()=>setItems(p=>[...p,{id:uid(),time:"TBD",action:"",details:"",notes:"",category:catOptions[0],done:false}])}>+ Add Item</button>
      </div>
      <div className="cat-legend">
        {catOptions.map(c=>(
          <span key={c} className="cat-dot">
            <span className="dot" style={{background:CATEGORY_COLORS[c]}}/>
            {CATEGORY_LABELS[c]}
          </span>
        ))}
      </div>
      {phases.map(phase=>(
        <div key={phase}>
          <div className="phase-header" style={{borderColor:CATEGORY_COLORS[phase]||"var(--gold)"}}>{CATEGORY_LABELS[phase]||phase}</div>
          {items.filter(t=>t.category===phase).map(t=>(
            <div key={t.id} className={`timeline-row timeline-category-${t.category} ${t.done?"done":""}`}>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                <input type="checkbox" checked={!!t.done} onChange={()=>update(t.id,"done",!t.done)} style={{width:16,height:16}}/>
                <input type="text" value={t.time} onChange={e=>update(t.id,"time",e.target.value)} style={{fontSize:11,fontWeight:600,color:"var(--burgundy)",border:"1px solid var(--border)",borderRadius:4,padding:"2px 4px"}} placeholder="Time"/>
              </div>
              <input type="text" value={t.action} onChange={e=>update(t.id,"action",e.target.value)} style={{fontWeight:600,textDecoration:t.done?"line-through":"none"}} placeholder="Action"/>
              <input type="text" value={t.details} onChange={e=>update(t.id,"details",e.target.value)} style={{fontSize:12,color:"var(--mid)"}} placeholder="Details"/>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <input type="text" value={t.notes} onChange={e=>update(t.id,"notes",e.target.value)} style={{fontSize:11,color:"var(--mid)",fontStyle:"italic"}} placeholder="Notes"/>
                <select value={t.category} onChange={e=>update(t.id,"category",e.target.value)} style={{fontSize:10,maxWidth:80}}>
                  {catOptions.map(c=><option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </select>
                <button className="btn btn-danger btn-sm" onClick={()=>setItems(p=>p.filter(x=>x.id!==t.id))}>✕</button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function DayOfTab({weddingTimeline,setWeddingTimeline,receptionTimeline,setReceptionTimeline}){
  const [activeDay,setActiveDay]=useState("wedding");
  return(
    <div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        <button className={`btn ${activeDay==="wedding"?"btn-primary":"btn-ghost"}`} onClick={()=>setActiveDay("wedding")}>🛕 Wedding Day — July 1</button>
        <button className={`btn ${activeDay==="reception"?"btn-primary":"btn-ghost"}`} onClick={()=>setActiveDay("reception")}>🎉 Reception — July 2</button>
      </div>
      {activeDay==="wedding"&&(
        <>
          <div style={{background:"var(--gold-pale)",border:"1px solid var(--border)",borderRadius:8,padding:12,marginBottom:14,fontSize:12,color:"var(--mid)"}}>
            ⏰ Times marked <strong>TBD</strong> need to be confirmed with your hair & makeup artist, Gurdwara, and photographer. Fill them in once those bookings are confirmed.
          </div>
          <DayOfTimeline title="🛕 Wedding Day Timeline — July 1, 2027" items={weddingTimeline} setItems={setWeddingTimeline} dayKey="wedding"/>
        </>
      )}
      {activeDay==="reception"&&(
        <>
          <div style={{background:"var(--gold-pale)",border:"1px solid var(--border)",borderRadius:8,padding:12,marginBottom:14,fontSize:12,color:"var(--mid)"}}>
            🎤 Confirm MC name, entrance songs, speech order, first dance songs, and slideshow file with your DJ before the day.
          </div>
          <DayOfTimeline title="🎉 Reception Timeline — July 2, 2027" items={receptionTimeline} setItems={setReceptionTimeline} dayKey="reception"/>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VENDORS
// ─────────────────────────────────────────────────────────────────────────────
function VendorsTab({vendors,setVendors}){
  const [filterCat,setFilterCat]=useState("All"),[search,setSearch]=useState("");
  const cats=[...new Set(VENDOR_CATEGORIES_LIST.map(v=>v.cat))];
  const update=(id,f,v)=>setVendors(p=>p.map(x=>x.id===id?{...x,[f]:v}:x));
  const filtered=vendors.filter(v=>(filterCat==="All"||v.category===filterCat)&&(v.name.toLowerCase().includes(search.toLowerCase())||v.category.toLowerCase().includes(search.toLowerCase())));
  const groupedCats=[...new Set(filtered.map(v=>v.category))];
  const booked=vendors.filter(v=>v.booked).length;
  return(
    <div>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{margin:0}}>📇 Vendors <span className="badge">{booked}/{vendors.length} Booked</span></div>
          <button className="btn btn-primary btn-sm" onClick={()=>setVendors(p=>[...p,{id:uid(),category:"Other",name:"New Vendor",contact:"",phone:"",ig:"",price:"",booked:false,venue:"",notes:""}])}>+ Add Vendor</button>
        </div>
        <div className="filter-row">
          <input type="text" placeholder="Search vendors..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select value={filterCat} onChange={e=>setFilterCat(e.target.value)}><option value="All">All Categories</option>{cats.map(c=><option key={c} value={c}>{c}</option>)}</select>
        </div>
        {groupedCats.map(cat=>(
          <div key={cat}>
            <div className="cat-header">{cat}</div>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th style={{minWidth:160}}>Service</th>
                  <th style={{minWidth:140}}>Business Name</th>
                  <th style={{minWidth:120}}>Contact Name</th>
                  <th style={{minWidth:110}}>Phone</th>
                  <th style={{minWidth:120}}>Instagram</th>
                  <th style={{minWidth:100}}>Price ($)</th>
                  <th>Booked?</th>
                  <th style={{minWidth:160}}>Notes</th>
                  <th></th>
                </tr></thead>
                <tbody>
                  {filtered.filter(v=>v.category===cat).map(v=>(
                    <tr key={v.id} style={{background:v.booked?"#F0FAF3":undefined}}>
                      <td><input type="text" value={v.name} onChange={e=>update(v.id,"name",e.target.value)}/></td>
                      <td><input type="text" value={v.contact} onChange={e=>update(v.id,"contact",e.target.value)} placeholder="Business name"/></td>
                      <td><input type="text" value={v.contactName||""} onChange={e=>update(v.id,"contactName",e.target.value)} placeholder="Contact name"/></td>
                      <td><input type="tel" value={v.phone} onChange={e=>update(v.id,"phone",e.target.value)} placeholder="Phone"/></td>
                      <td><input type="text" value={v.ig} onChange={e=>update(v.id,"ig",e.target.value)} placeholder="@handle"/></td>
                      <td><input type="number" value={v.price} onChange={e=>update(v.id,"price",e.target.value)} placeholder="0"/></td>
                      <td style={{textAlign:"center"}}><input type="checkbox" checked={!!v.booked} onChange={e=>update(v.id,"booked",e.target.checked)}/></td>
                      <td><input type="text" value={v.notes} onChange={e=>update(v.id,"notes",e.target.value)} placeholder="Notes"/></td>
                      <td><button className="btn btn-danger btn-sm" onClick={()=>setVendors(p=>p.filter(x=>x.id!==v.id))}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BUDGET
// ─────────────────────────────────────────────────────────────────────────────
function BudgetTab({budget,setBudget}){
  const update=(id,f,v)=>setBudget(p=>p.map(r=>r.id===id?{...r,[f]:v}:r));
  const totalBudgeted=budget.reduce((s,r)=>s+(parseFloat(r.budgeted)||0),0);
  const totalPaid=budget.reduce((s,r)=>s+(parseFloat(r.paid)||0),0);
  const remaining=totalBudgeted-totalPaid;
  return(
    <div>
      <div className="stats-grid" style={{gridTemplateColumns:"repeat(3,1fr)"}}>
        <div className="stat-card"><div className="stat-num" style={{fontSize:18}}>{fmt(totalBudgeted)||"—"}</div><div className="stat-label">Total Budget</div></div>
        <div className="stat-card"><div className="stat-num" style={{fontSize:18,color:"var(--success)"}}>{fmt(totalPaid)||"—"}</div><div className="stat-label">Total Paid</div></div>
        <div className="stat-card"><div className="stat-num" style={{fontSize:18,color:remaining<0?"var(--danger)":"var(--warn)"}}>{totalBudgeted?fmt(remaining):"—"}</div><div className="stat-label">Remaining</div></div>
      </div>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{margin:0}}>💰 Budget by Category</div>
          <button className="btn btn-gold btn-sm" onClick={()=>setBudget(p=>[...p,{id:uid(),category:"Other",budgeted:"",paid:"",vendor:"",notes:""}])}>+ Add Row</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th style={{minWidth:200}}>Category</th><th style={{minWidth:110}}>Budgeted ($)</th><th style={{minWidth:110}}>Paid ($)</th>
              <th style={{minWidth:110}}>Remaining</th><th style={{minWidth:140}}>Vendor</th><th style={{minWidth:160}}>Notes</th><th></th>
            </tr></thead>
            <tbody>
              {budget.map(r=>{const diff=(parseFloat(r.budgeted)||0)-(parseFloat(r.paid)||0);return(
                <tr key={r.id}>
                  <td><input type="text" value={r.category} onChange={e=>update(r.id,"category",e.target.value)}/></td>
                  <td><input type="number" value={r.budgeted} onChange={e=>update(r.id,"budgeted",e.target.value)} placeholder="0"/></td>
                  <td><input type="number" value={r.paid} onChange={e=>update(r.id,"paid",e.target.value)} placeholder="0"/></td>
                  <td style={{fontWeight:600,color:diff<0?"var(--danger)":diff===0&&r.budgeted?"var(--success)":"var(--mid)"}}>{r.budgeted?fmt(diff):"—"}</td>
                  <td><input type="text" value={r.vendor} onChange={e=>update(r.id,"vendor",e.target.value)} placeholder="Vendor name"/></td>
                  <td><input type="text" value={r.notes} onChange={e=>update(r.id,"notes",e.target.value)} placeholder="Notes"/></td>
                  <td><button className="btn btn-danger btn-sm" onClick={()=>setBudget(p=>p.filter(x=>x.id!==r.id))}>✕</button></td>
                </tr>
              );})}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTFITS
// ─────────────────────────────────────────────────────────────────────────────
function OutfitsTab({outfits,setOutfits}){
  const update=(id,f,v)=>setOutfits(p=>p.map(o=>o.id===id?{...o,[f]:v}:o));
  return(
    <div>
      <div className="card">
        <div className="card-title">👗 Outfit Tracker by Event</div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th style={{minWidth:180}}>Event</th>
              <th style={{minWidth:160}}>Mini's Outfit</th><th style={{minWidth:90}}>Colour</th>
              <th style={{minWidth:160}}>Paul's Outfit</th><th style={{minWidth:90}}>Colour</th>
              <th style={{minWidth:160}}>Notes</th>
            </tr></thead>
            <tbody>
              {outfits.map(o=>(
                <tr key={o.id}>
                  <td style={{fontWeight:600,fontSize:12,whiteSpace:"nowrap"}}>{o.event}</td>
                  <td><input type="text" value={o.brideOutfit} onChange={e=>update(o.id,"brideOutfit",e.target.value)} placeholder="e.g. Pink lehenga"/></td>
                  <td><input type="text" value={o.brideColour} onChange={e=>update(o.id,"brideColour",e.target.value)} placeholder="e.g. Blush"/></td>
                  <td><input type="text" value={o.groomOutfit} onChange={e=>update(o.id,"groomOutfit",e.target.value)} placeholder="e.g. Navy sherwani"/></td>
                  <td><input type="text" value={o.groomColour} onChange={e=>update(o.id,"groomColour",e.target.value)} placeholder="e.g. Navy"/></td>
                  <td><input type="text" value={o.notes} onChange={e=>update(o.id,"notes",e.target.value)} placeholder="Notes"/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PLANNING TIMELINE
// ─────────────────────────────────────────────────────────────────────────────
function TimelineTab({timeline,setTimeline}){
  const phases=[...new Set(timeline.map(t=>t.phase))];
  const done=timeline.filter(t=>t.done).length;
  const PHASE_OPTIONS=["12+ Months Before","9–12 Months Before","6–9 Months Before","3–6 Months Before","1–3 Months Before","2–4 Weeks Before","Week Of","Wedding Day (July 1)","Reception Day (July 2)","Day After (July 4)"];
  return(
    <div>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{margin:0}}>🗓 Planning Timeline <span className="badge">{done}/{timeline.length} Done</span></div>
          <button className="btn btn-primary btn-sm" onClick={()=>setTimeline(p=>[...p,{id:uid(),phase:"3–6 Months Before",task:"",done:false}])}>+ Add Item</button>
        </div>
        <div className="progress-bar" style={{height:8,marginBottom:16}}><div className="progress-fill" style={{width:`${timeline.length?(done/timeline.length)*100:0}%`}}/></div>
        {phases.map(phase=>(
          <div key={phase}>
            <div className="phase-header">{phase}</div>
            {timeline.filter(t=>t.phase===phase).map(t=>(
              <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",borderRadius:6,marginBottom:4,background:t.done?"var(--gold-pale)":"white",border:"1px solid var(--border)",opacity:t.done?0.7:1}}>
                <input type="checkbox" checked={t.done} onChange={()=>setTimeline(p=>p.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/>
                <input type="text" value={t.task} onChange={e=>setTimeline(p=>p.map(x=>x.id===t.id?{...x,task:e.target.value}:x))}
                  style={{flex:1,border:"none",background:"transparent",padding:"2px 0",textDecoration:t.done?"line-through":"none",color:t.done?"var(--mid)":"var(--charcoal)"}}/>
                <select value={t.phase} onChange={e=>setTimeline(p=>p.map(x=>x.id===t.id?{...x,phase:e.target.value}:x))} style={{maxWidth:160,fontSize:11}}>
                  {PHASE_OPTIONS.map(ph=><option key={ph} value={ph}>{ph}</option>)}
                </select>
                <button className="btn btn-danger btn-sm" onClick={()=>setTimeline(p=>p.filter(x=>x.id!==t.id))}>✕</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TODOS
// ─────────────────────────────────────────────────────────────────────────────
function TodosTab({todos,setTodos}){
  const [filter,setFilter]=useState("All");
  const done=todos.filter(t=>t.done).length;
  const update=(id,f,v)=>setTodos(p=>p.map(t=>t.id===id?{...t,[f]:v}:t));
  const filtered=todos.filter(t=>filter==="All"?true:filter==="Done"?t.done:filter==="Pending"?!t.done:t.priority===filter);
  return(
    <div>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{margin:0}}>✅ To-Do List <span className="badge">{done}/{todos.length}</span></div>
          <button className="btn btn-primary btn-sm" onClick={()=>setTodos(p=>[...p,{id:uid(),task:"",done:false,priority:"Medium",assignee:"Both"}])}>+ Add Task</button>
        </div>
        <div className="filter-row">
          {["All","Pending","Done","High","Medium","Low"].map(f=>(
            <button key={f} className={`btn btn-sm ${filter===f?"btn-primary":"btn-ghost"}`} onClick={()=>setFilter(f)}>{f}</button>
          ))}
        </div>
        <div className="progress-bar" style={{height:8,marginBottom:14}}><div className="progress-fill" style={{width:`${todos.length?(done/todos.length)*100:0}%`}}/></div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th style={{width:32}}>✓</th><th>Task</th>
              <th style={{minWidth:90}}>Priority</th><th style={{minWidth:90}}>Assignee</th><th></th>
            </tr></thead>
            <tbody>
              {filtered.length===0&&<tr><td colSpan={5} className="empty-state">No tasks here</td></tr>}
              {filtered.map(t=>(
                <tr key={t.id} style={{opacity:t.done?0.6:1}}>
                  <td><input type="checkbox" checked={t.done} onChange={()=>update(t.id,"done",!t.done)}/></td>
                  <td><input type="text" value={t.task} onChange={e=>update(t.id,"task",e.target.value)} style={{textDecoration:t.done?"line-through":"none"}}/></td>
                  <td><select value={t.priority} onChange={e=>update(t.id,"priority",e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></td>
                  <td><select value={t.assignee} onChange={e=>update(t.id,"assignee",e.target.value)}><option>Both</option><option>Mini</option><option>Paul</option><option>Family</option></select></td>
                  <td><button className="btn btn-danger btn-sm" onClick={()=>setTodos(p=>p.filter(x=>x.id!==t.id))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP SHELL
// ─────────────────────────────────────────────────────────────────────────────
const TABS = [
  {id:"overview",  label:"Overview"},
  {id:"day-of",    label:"Day-Of"},
  {id:"contacts",  label:"Contacts"},
  {id:"guests",    label:"Guests"},
  {id:"events",    label:"By Event"},
  {id:"vendors",   label:"Vendors"},
  {id:"budget",    label:"Budget"},
  {id:"outfits",   label:"Outfits"},
  {id:"timeline",  label:"Timeline"},
  {id:"todos",     label:"To-Dos"},
];

export default function App(){
  const [tab,setTab]=useState("overview");
  const [guests,setGuests,gS]           = useSupabaseData("wedding_guests",   DEFAULT_GUESTS);
  const [budget,setBudget,bS]           = useSupabaseData("wedding_budget",   DEFAULT_BUDGET);
  const [vendors,setVendors,vS]         = useSupabaseData("wedding_vendors",  DEFAULT_VENDORS);
  const [outfits,setOutfits,oS]         = useSupabaseData("wedding_outfits",  DEFAULT_OUTFITS);
  const [timeline,setTimeline,tlS]      = useSupabaseData("wedding_timeline", DEFAULT_TIMELINE);
  const [todos,setTodos,tS]             = useSupabaseData("wedding_todos",    DEFAULT_TODOS);
  const [contacts,setContacts,cS]       = useSupabaseData("wedding_contacts", DEFAULT_CONTACTS);
  const [weddingTimeline,setWeddingTimeline,wtS]     = useSupabaseData("wedding_day_timeline",   DEFAULT_WEDDING_TIMELINE);
  const [receptionTimeline,setReceptionTimeline,rtS] = useSupabaseData("wedding_reception_timeline", DEFAULT_RECEPTION_TIMELINE);

  const isSyncing=gS||bS||vS||oS||tlS||tS||cS||wtS||rtS;

  return(
    <>
      <style>{css}</style>
      <div className="app">
        <div className="header">
          <div className="header-title">✦ Mini & Paul Heer ✦</div>
          <div className="header-sub">Punjabi Wedding · June 26 – July 4, 2027</div>
          <div className="header-venues">🛕 Dukh Nivaran Gurdwara, Surrey &nbsp;·&nbsp; 🎉 Fraserview Banquet Hall, Vancouver</div>
          <div className="header-sync">{isSyncing?<span className="sync-saving">⟳ Saving...</span>:<span className="sync-live">✓ Live — syncs across all devices</span>}</div>
        </div>
        <nav className="nav">
          {TABS.map(t=><button key={t.id} className={`nav-btn ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)}>{t.label}</button>)}
        </nav>
        <div className="content">
          {tab==="overview"  && <OverviewTab guests={guests} todos={todos} budget={budget} vendors={vendors}/>}
          {tab==="day-of"    && <DayOfTab weddingTimeline={weddingTimeline} setWeddingTimeline={setWeddingTimeline} receptionTimeline={receptionTimeline} setReceptionTimeline={setReceptionTimeline}/>}
          {tab==="contacts"  && <ContactsTab contacts={contacts} setContacts={setContacts}/>}
          {tab==="guests"    && <GuestTab guests={guests} setGuests={setGuests}/>}
          {tab==="events"    && <EventsTab guests={guests}/>}
          {tab==="vendors"   && <VendorsTab vendors={vendors} setVendors={setVendors}/>}
          {tab==="budget"    && <BudgetTab budget={budget} setBudget={setBudget}/>}
          {tab==="outfits"   && <OutfitsTab outfits={outfits} setOutfits={setOutfits}/>}
          {tab==="timeline"  && <TimelineTab timeline={timeline} setTimeline={setTimeline}/>}
          {tab==="todos"     && <TodosTab todos={todos} setTodos={setTodos}/>}
        </div>
      </div>
    </>
  );
}
