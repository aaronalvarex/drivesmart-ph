/* Road signs and traffic rules (the quiz questions are in the MySQL database, not here). */
window.DRIVE_DATA = {
 "signs": [
  {
   "img": "warning_sharp_turn.png",
   "title": "Sharp Turn",
   "desc": "Indicates a sharp change in the direction of the roadway ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_double_sharp_turn.png",
   "title": "Double Sharp Turn",
   "desc": "Indicates two consecutive sharp turns ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_curve.png",
   "title": "Curve",
   "desc": "Indicates a curved section of the roadway ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_t_junction.png",
   "title": "T-Junction Ahead",
   "desc": "Indicates that the road terminates at a T-junction ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_y_junction.png",
   "title": "Y-Junction Ahead",
   "desc": "Indicates a Y-shaped junction where the roadway divides ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_intersection_ahead.png",
   "title": "Intersection Ahead",
   "desc": "Indicates an intersection ahead where road users should exercise caution.",
   "cat": "Warning"
  },
  {
   "img": "warning_roundabout_ahead.png",
   "title": "Roundabout Ahead",
   "desc": "Indicates that a roundabout is located ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_side_road_junction_ahead.png",
   "title": "Side Road Junction Ahead",
   "desc": "Indicates that a side road intersects with the main road ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_approach_to_intersection_side_road.png",
   "title": "Approach to Intersection – Side Road",
   "desc": "Indicates that a side road intersects with the main roadway ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_approach_intersection_merging_traffic.png",
   "title": "Approach to Intersection – Merging Traffic",
   "desc": "Indicates that traffic from another roadway will merge with the main traffic flow ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_traffic_lights_ahead.png",
   "title": "Traffic Lights Ahead",
   "desc": "Indicates the presence of traffic lights ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_stop_sign_ahead.png",
   "title": "Stop Sign Ahead",
   "desc": "Indicates that a stop sign is located ahead and requires the vehicle to stop.",
   "cat": "Warning"
  },
  {
   "img": "warning_give_way_sign_ahead.png",
   "title": "Give Way Sign Ahead",
   "desc": "Indicates that drivers must give way to other road users at the upcoming location.",
   "cat": "Warning"
  },
  {
   "img": "warning_road_narrows_ahead.png",
   "title": "Road Narrows Ahead",
   "desc": "Indicates that the roadway becomes narrower ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_narrow_bridge_ahead.png",
   "title": "Narrow Bridge Ahead",
   "desc": "Indicates that a narrow bridge is located ahead.",
   "cat": "Warning"
  },
  {
   "img": "warning_divided_road_ahead.png",
   "title": "Divided Road Ahead",
   "desc": "Indicates that the roadway ahead is divided into separate traffic directions.",
   "cat": "Warning"
  },
  {
   "img": "warning_end_of_divided_road_ahead.png",
   "title": "End of Divided Road Ahead",
   "desc": "Indicates that the divided roadway ends and traffic will proceed on a single roadway.",
   "cat": "Warning"
  },
  {
   "img": "regulatory_no_entry_all_vehicles.png",
   "title": "No Entry for All Types of Vehicles",
   "desc": "Prohibits all types of vehicles from entering the designated area.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_bicycles.png",
   "title": "No Bicycles",
   "desc": "Prohibits bicycles from entering or using the designated roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_motorcycles.png",
   "title": "No Motorcycles",
   "desc": "Prohibits motorcycles from entering or using the designated roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_cars.png",
   "title": "No Cars",
   "desc": "Prohibits cars from entering or using the designated roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_buses.png",
   "title": "No Buses",
   "desc": "Prohibits buses from entering or using the designated roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_trucks.png",
   "title": "No Trucks",
   "desc": "Prohibits trucks from entering or using the designated roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_pedestrian_crossing.png",
   "title": "No Pedestrian Crossing",
   "desc": "Prohibits pedestrians from crossing at the designated location.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_use_overpass.png",
   "title": "Use Overpass",
   "desc": "Directs pedestrians to use the designated overpass for crossing the roadway.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_use_pedestrian_crossing.png",
   "title": "Use Pedestrian Crossing",
   "desc": "Directs pedestrians to cross only at the designated pedestrian crossing.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_right_turn.png",
   "title": "No Right Turn",
   "desc": "Prohibits vehicles from making a right turn at the designated location.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_left_turn.png",
   "title": "No Left Turn",
   "desc": "Prohibits vehicles from making a left turn at the designated location.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_u_turn.png",
   "title": "No U-Turn",
   "desc": "Prohibits vehicles from making a U-turn at the designated location.",
   "cat": "Regulatory"
  },
  {
   "img": "regulatory_no_overtaking_zone.png",
   "title": "No Overtaking Zone",
   "desc": "Prohibits vehicles from overtaking other vehicles within the designated area.",
   "cat": "Regulatory"
  },
  {
   "img": "pedestrian_crossing_ahead.png",
   "title": "Pedestrian Crossing Ahead",
   "desc": "Indicates a designated pedestrian crossing ahead.",
   "cat": "Pedestrian"
  },
  {
   "img": "pedestrian_children_crossing_ahead.png",
   "title": "Children Crossing Ahead",
   "desc": "Indicates an area where children may cross the roadway.",
   "cat": "Pedestrian"
  },
  {
   "img": "pedestrian_bike_lane_ahead.png",
   "title": "Bike Lane Ahead",
   "desc": "Indicates the presence of a designated bicycle lane ahead.",
   "cat": "Pedestrian"
  },
  {
   "img": "pedestrian_pwd_crossing_ahead.png",
   "title": "Persons with Disabilities (PWDs) Crossing Ahead",
   "desc": "Indicates an area where persons with disabilities may cross the roadway ahead.",
   "cat": "Pedestrian"
  },
  {
   "img": "pedestrian_advising_pedestrians_cross_designated_areas.png",
   "title": "Advising Pedestrians to Cross at Designated Areas",
   "desc": "Advises pedestrians to use designated crossing areas when crossing the roadway.",
   "cat": "Pedestrian"
  },
  {
   "img": "road_obstacle_opening_bridge_ahead.png",
   "title": "Opening Bridge Ahead",
   "desc": "Indicates the presence of an opening bridge ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_uneven_road.png",
   "title": "Uneven Road",
   "desc": "Indicates an uneven or irregular road surface ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_hump_ahead.png",
   "title": "Hump Ahead",
   "desc": "Indicates the presence of a road hump ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_downhill_sign.png",
   "title": "Downhill Sign",
   "desc": "Indicates a steep downward slope on the roadway ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_uphill_sign.png",
   "title": "Uphill Sign",
   "desc": "Indicates a steep upward slope on the roadway ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_low_flying_airplane_zone.png",
   "title": "Low-Flying Airplane Zone",
   "desc": "Indicates an area where low-flying aircraft may be present.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_slippery_road.png",
   "title": "Slippery Road",
   "desc": "Indicates that the road surface may be slippery, particularly under wet conditions.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_spillway_ahead.png",
   "title": "Spillway Ahead",
   "desc": "Indicates the presence of a spillway crossing ahead.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_flood_prone_area.png",
   "title": "Flood-Prone Area",
   "desc": "Indicates an area where flooding may occur.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_landslide_prone_area.png",
   "title": "Landslide-Prone Area",
   "desc": "Indicates an area susceptible to landslides.",
   "cat": "Road Obstacle"
  },
  {
   "img": "road_obstacle_animal_crossing_ahead.png",
   "title": "Animal Crossing Ahead",
   "desc": "Indicates that animals may cross the roadway ahead.",
   "cat": "Road Obstacle"
  }
 ],
 "rules": [
  {
   "id": "turning_overtaking",
   "title": "Rules on Turning and Overtaking",
   "sub": "Rules that drivers must follow when turning, meeting oncoming vehicles, overtaking, and passing other vehicles on the road.",
   "count": "10 Rules",
   "items": [
    {
     "n": "01",
     "title": "Turning to the Left",
     "text": "When turning to the left in going from one highway to another, every vehicle shall be conducted to the right of the center of the intersection of the highway."
    },
    {
     "n": "02",
     "title": "Meeting Oncoming Vehicles",
     "text": "Every person operating a motor vehicle or an animal-drawn vehicle on a highway shall pass to the right when meeting persons or vehicles coming toward him, and to the left when overtaking persons or vehicles going in the same direction."
    },
    {
     "n": "03",
     "title": "Overtaking a Vehicle",
     "text": "The driver of any motor vehicle overtaking another vehicle proceeding in the same direction shall pass at a safe distance to the left thereof. The driver should make sure that the overtaking movement can be completed safely."
    },
    {
     "n": "04",
     "title": "Cutting an Overtaken Vehicle",
     "text": "No driver shall drive to the right side of the highway after overtaking before his motor vehicle is safely clear of the vehicle that was overtaken. The driver must make sure there is enough distance before returning to the right side."
    },
    {
     "n": "05",
     "title": "Driver to Give Way to Overtaking Vehicle (Lane Straddling)",
     "text": "The driver of a vehicle about to be overtaken and passed by another vehicle approaching from the rear shall give way to the overtaking vehicle when a suitable and audible signal is given by the driver of the overtaking vehicle."
    },
    {
     "n": "06",
     "title": "Driver to Give Way to Overtaking Vehicle",
     "text": "A driver whose vehicle is being overtaken shall give way to the overtaking vehicle and shall not increase the speed of his vehicle until he has been completely passed by the overtaking vehicle."
    },
    {
     "n": "07",
     "title": "Restrictions on Overtaking and Passing — Center Line",
     "text": "A driver shall not drive to the left side of the center line of a highway when overtaking or passing another vehicle proceeding in the same direction unless the left side is clearly visible and free of oncoming traffic for a sufficient distance ahead to permit the overtaking or passing safely."
    },
    {
     "n": "08",
     "title": "Restrictions on Overtaking and Passing — Crest/Curve Visibility",
     "text": "A driver shall not overtake or pass another vehicle when approaching the crest of a grade or upon a curve where the driver's view along the highway is obstructed within a distance of 500 feet ahead, except on a highway with two or more lanes for traffic moving in one direction."
    },
    {
     "n": "09",
     "title": "Overtaking at Railway Grade Crossing",
     "text": "No driver shall overtake or pass another vehicle proceeding in the same direction at any railway grade crossing."
    },
    {
     "n": "10",
     "title": "Overtaking at an Intersection",
     "text": "At an intersection of highways, overtaking or passing is prohibited, except on a highway having two or more lanes for movement of traffic in one direction, where a driver may overtake another vehicle on the right."
    }
   ]
  },
  {
   "id": "changing_lanes",
   "title": "Changing of Lanes",
   "sub": "Rules that drivers should follow when changing lanes to maintain proper positioning and avoid interfering with other vehicles.",
   "count": "4 Rules",
   "items": [
    {
     "n": "01",
     "title": "Changing Lanes Safely",
     "text": "Before changing lanes, the driver should first make sure that the movement can be performed safely. The driver should observe the vehicles around the intended lane and avoid making a lane change that may interfere with other road users."
    },
    {
     "n": "02",
     "title": "Give a Proper Signal",
     "text": "The driver should give a proper signal before changing lanes to communicate the intended movement to other drivers. Giving a signal helps other road users anticipate the vehicle's movement and respond appropriately."
    },
    {
     "n": "03",
     "title": "Check the Intended Lane",
     "text": "The driver must check the lane that the vehicle is about to enter before moving into it. The driver should make sure that there is enough space and that the lane change will not create danger, obstruction, or unnecessary interference with vehicles already using that lane."
    },
    {
     "n": "04",
     "title": "Complete the Lane Change Safely",
     "text": "After checking the surrounding traffic and giving the proper signal, the driver should change lanes only when it is safe. The vehicle should be positioned properly in the new lane, while the driver continues to observe nearby vehicles and road conditions."
    }
   ]
  },
  {
   "id": "right_of_way",
   "title": "Right-of-Way Rules",
   "sub": "Learn the basic rules on who should give way to other road users.",
   "count": "3 Rules",
   "items": [
    {
     "n": "01",
     "title": "Right-of-Way at Intersections",
     "text": "Drivers should observe the proper right-of-way when approaching and passing through an intersection. Give way when required to avoid conflicts with other vehicles."
    },
    {
     "n": "02",
     "title": "Right-of-Way When Turning",
     "text": "When making a turn, drivers should yield when necessary and make sure that the movement can be completed safely without interfering with other road users."
    },
    {
     "n": "03",
     "title": "Right-of-Way for Pedestrians",
     "text": "Drivers should slow down and give way to pedestrians when required, especially when pedestrians are crossing at designated pedestrian areas."
    }
   ]
  },
  {
   "id": "yellow_box",
   "title": "Yellow Box Prohibitions",
   "sub": "Learn the rules on entering and stopping in yellow box areas and how to keep intersections clear.",
   "count": "5 Rules",
   "items": [
    {
     "n": "01",
     "title": "Do Not Enter a Blocked Yellow Box",
     "text": "Do not enter a yellow box area when traffic ahead is stopped and there is no space for your vehicle to pass through."
    },
    {
     "n": "02",
     "title": "Keep the Intersection Clear",
     "text": "Drivers should avoid blocking the intersection because this can prevent other vehicles from moving safely."
    },
    {
     "n": "03",
     "title": "Do Not Stop Inside the Yellow Box",
     "text": "Do not stop your vehicle inside the yellow box when doing so would block the movement of other road users."
    },
    {
     "n": "04",
     "title": "Wait Before Entering",
     "text": "If there is not enough space beyond the yellow box, wait until the traffic ahead moves before entering the area."
    },
    {
     "n": "05",
     "title": "Follow Traffic Signals and Road Markings",
     "text": "Always observe traffic signals, signs, and road markings when approaching and passing through a yellow box area."
    }
   ]
  },
  {
   "id": "emergency_vehicle",
   "title": "Emergency Vehicles",
   "sub": "Learn the rules on giving way to emergency vehicles and the special driving privileges allowed during emergencies.",
   "count": "4 Rules",
   "items": [
    {
     "n": "01",
     "title": "Right-of-Way for Emergency Vehicles",
     "text": "Drivers must give way to police cars, fire trucks, ambulances, and other authorized emergency vehicles when they are responding to an emergency."
    },
    {
     "n": "02",
     "title": "Give Way to Emergency Vehicles",
     "text": "When an emergency vehicle approaches with its warning signals, drivers should move safely to the side and allow the emergency vehicle to pass."
    },
    {
     "n": "03",
     "title": "Speed De-Restriction",
     "text": "Authorized emergency vehicles may be allowed to exceed ordinary speed restrictions when responding to an emergency, provided that they operate with due regard for safety."
    },
    {
     "n": "04",
     "title": "Allow Emergency Vehicles to Pass",
     "text": "Drivers should not follow, block, or interfere with an emergency vehicle. After it has safely passed, drivers may continue their journey while following normal traffic rules."
    }
   ]
  },
  {
   "id": "parking",
   "title": "Parking",
   "sub": "Learn where parking is prohibited to help keep roads, intersections, and access points clear.",
   "count": "8 Rules",
   "items": [
    {
     "n": "01",
     "title": "Parking in an Intersection",
     "text": "Parking is prohibited in an intersection."
    },
    {
     "n": "02",
     "title": "Parking on a Crosswalk",
     "text": "Parking is prohibited on a crosswalk."
    },
    {
     "n": "03",
     "title": "Within 6 Meters of an Intersection",
     "text": "Parking is prohibited within 6 meters of an intersection."
    },
    {
     "n": "04",
     "title": "Within 4 Meters of a Driveway Entrance",
     "text": "Parking is prohibited within 4 meters of a driveway entrance."
    },
    {
     "n": "05",
     "title": "Within 4 Meters of a Fire Hydrant",
     "text": "Parking is prohibited within 4 meters of a fire hydrant."
    },
    {
     "n": "06",
     "title": "In Front of a Private Driveway",
     "text": "Parking is prohibited in front of a private driveway."
    },
    {
     "n": "07",
     "title": "Beside a Parked or Unmoving Vehicle",
     "text": "Parking is prohibited on the roadway side of any unmoving or parked motor vehicle at the curb or edge of the highway."
    },
    {
     "n": "08",
     "title": "Where Parking Prohibition Signs Are Installed",
     "text": "Parking is prohibited at places where signs indicating the prohibition have been installed."
    }
   ]
  },
  {
   "id": "hitching",
   "title": "Hitching and Driving Against Traffic",
   "sub": "Learn the rules on hitching and driving against traffic.",
   "count": "2 Rules",
   "items": [
    {
     "n": "01",
     "title": "Hitching",
     "text": "No person shall hitch or permit a person, bicycle, motorcycle, tricycle, or skate roller to hitch to a motor vehicle."
    },
    {
     "n": "02",
     "title": "Driving Against Traffic",
     "text": "Every person operating a motor vehicle or an animal-drawn vehicle on a highway shall pass to the right when meeting persons or vehicles coming toward him."
    }
   ]
  },
  {
   "id": "red_flag_lights",
   "title": "Red Flag Lights",
   "sub": "Rules on red lights used for loads extending beyond the vehicle.",
   "count": "1 Rule",
   "items": [
    {
     "n": "01",
     "title": "Red Flag Lights",
     "text": "Whenever the load of any vehicle extends more than one meter beyond the bed or body thereof, a red flag not less than thirty centimeters in length and width shall be displayed at every projecting end of the load. During the required nighttime hours, red lights visible at least fifty meters away shall be displayed instead of the red flags."
    }
   ]
  },
  {
   "id": "use_red_flags",
   "title": "Use of Red Flags",
   "sub": "Rules on the proper use of red flags on the road.",
   "count": "1 Rule",
   "items": [
    {
     "n": "01",
     "title": "Use of Red Flags",
     "text": "Red flags shall be used to warn approaching vehicles of an obstruction or danger on the road when required."
    }
   ]
  },
  {
   "id": "mufflers",
   "title": "Mufflers",
   "sub": "Rule concerning the use of mufflers on motor vehicles.",
   "count": "1 Rule",
   "items": [
    {
     "n": "01",
     "title": "Mufflers",
     "text": "Every motor vehicle shall be provided with a muffler or similar device to prevent unnecessary or excessive noise."
    }
   ]
  },
  {
   "id": "tires",
   "title": "Tires of Motor Vehicles",
   "sub": "Rules concerning the tires of motor vehicles.",
   "count": "1 Rule",
   "items": [
    {
     "n": "01",
     "title": "Tires of Motor Vehicles",
     "text": "No person shall operate a motor vehicle with tires that are unsafe or not suitable for use on the road."
    }
   ]
  },
  {
   "id": "road_crash",
   "title": "In Case of a Road Crash",
   "sub": "Rules that a driver must follow in case of a road crash.",
   "count": "3 Rules",
   "items": [
    {
     "n": "01",
     "title": "Stop After a Crash",
     "text": "In case of a motor vehicle accident, the driver shall immediately stop and render assistance to the victim when required."
    },
    {
     "n": "02",
     "title": "Give Information",
     "text": "The driver involved in a road crash shall give his true name and address, and the name and address of the owner of the motor vehicle, to the proper authorities or person concerned."
    },
    {
     "n": "03",
     "title": "Do Not Leave Without Giving Information",
     "text": "A driver involved in a road crash shall not leave the scene without giving the required information and assistance, except when there is a valid reason allowed by law."
    }
   ]
  },
  {
   "id": "other_driving_rules",
   "title": "Other Driving Rules",
   "sub": "Other important rules that drivers must follow while using the road.",
   "count": "2 Rules",
   "items": [
    {
     "n": "01",
     "title": "No Driving or Parking on Sidewalks",
     "text": "No person shall drive or park a motor vehicle on any sidewalk, path, alley, or other place not intended for vehicular traffic or parking."
    },
    {
     "n": "02",
     "title": "Follow Traffic Rules and Signs",
     "text": "Drivers must obey the traffic rules, signs, signals, and other regulations established for the safe movement of traffic."
    }
   ]
  }
 ]
};
