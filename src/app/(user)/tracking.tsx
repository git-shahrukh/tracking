
// import React, { useEffect, useRef, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Pressable,
//   Animated,
//   ActivityIndicator,
//   Platform,
//   ScrollView,
// } from "react-native";
// import * as Location from "expo-location";
// import { useRouter } from "expo-router";
// import { useAuthStore } from "@/features/auth/store/auth.store";
// import { trackingApi } from "@/core/api/tracking.api";
// type Tab = "home" | "profile";

// export default function TrackingScreen() {
//   const router = useRouter();

//   const logout = useAuthStore((state) => state.logout);
//   const user = useAuthStore((state) => state.user);

//   const [activeTab, setActiveTab] = useState<Tab>("home");
//   const [location, setLocation] =
//     useState<Location.LocationObject | null>(null);
//   const [locationStatus, setLocationStatus] =
//     useState("Requesting location permission...");
//   const [locationLoading, setLocationLoading] = useState(true);

//   const logoutScale = useRef(new Animated.Value(1)).current;

//   // Request permission and start live location updates
//   useEffect(() => {
//     let subscription: Location.LocationSubscription | null = null;
//     let isMounted = true;

//     const startLocationTracking = async () => {
//       try {
//         setLocationLoading(true);
//         setLocationStatus("Checking location permission...");

//         const { status } =
//           await Location.requestForegroundPermissionsAsync();

//         if (!isMounted) return;

//         if (status !== "granted") {
//           setLocationStatus(
//             "Location permission denied. Please enable it in settings."
//           );
//           setLocationLoading(false);
//           return;
//         }

//         setLocationStatus("Getting your current location...");

//         const currentLocation =
//           await Location.getCurrentPositionAsync({
//             accuracy: Location.Accuracy.Balanced,
//           });

//         if (!isMounted) return;

//         setLocation(currentLocation);
//         setLocationStatus("Live location tracking active");
//         setLocationLoading(false);

//         // Listen for continuous location changes
//         subscription = await Location.watchPositionAsync(
//           {
//             accuracy: Location.Accuracy.Balanced,
//             timeInterval: 5000,
//             distanceInterval: 5,
//           },
//           (newLocation) => {
//             if (isMounted) {
//               setLocation(newLocation);
//               pushToBackend(newLocation);
//               setLocationStatus("Live location tracking active");
//             }
//           }
//         );
//       } catch (error) {
//         console.error("Location error:", error);

//         if (isMounted) {
//           setLocationStatus("Unable to retrieve location.");
//           setLocationLoading(false);
//         }
//       }
//     };

//     startLocationTracking();

//     return () => {
//       isMounted = false;
//       subscription?.remove();
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await logout();
//       router.replace("/login");
//     } catch (error) {
//       console.error("Logout failed:", error);
//     }
//   };

//   const animateLogout = (value: number) => {
//     Animated.spring(logoutScale, {
//       toValue: value,
//       useNativeDriver: Platform.OS !== "web",
//     }).start();
//   };

//   const displayUser = user as any;

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>TRACKING</Text>
//           <Text style={styles.headerSubtitle}>
//             Location Management
//           </Text>
//         </View>

//         <Animated.View style={{ transform: [{ scale: logoutScale }] }}>
//           <Pressable
//             style={styles.logoutButton}
//             onPressIn={() => animateLogout(0.94)}
//             onPressOut={() => animateLogout(1)}
//             onPress={handleLogout}
//           >
//             <Text style={styles.logoutText}>Logout</Text>
//           </Pressable>
//         </Animated.View>
//       </View>

//       {/* Main Content */}
//       <ScrollView
//         style={styles.content}
//         contentContainerStyle={styles.contentContainer}
//       >
//         {activeTab === "home" ? (
//           <>
//             <Text style={styles.welcome}>
//               Welcome{displayUser?.name ? `, ${displayUser.name}` : ""}!
//             </Text>

//             <Text style={styles.description}>
//               Your live location tracking dashboard.
//             </Text>

//             {/* Location Status */}
//             <View style={styles.locationCard}>
//               <Text style={styles.cardTitle}>Location Status</Text>

//               <View style={styles.statusRow}>
//                 <View
//                   style={[
//                     styles.statusDot,
//                     location ? styles.activeDot : styles.inactiveDot,
//                   ]}
//                 />
//                 <Text style={styles.statusText}>
//                   {locationStatus}
//                 </Text>
//               </View>

//               {locationLoading && (
//                 <ActivityIndicator
//                   size="large"
//                   color="#2563EB"
//                   style={styles.loader}
//                 />
//               )}

//               {location && (
//                 <View style={styles.coordinates}>
//                   <Text style={styles.coordinateLabel}>
//                     Latitude
//                   </Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.latitude.toFixed(6)}
//                   </Text>

//                   <Text style={styles.coordinateLabel}>
//                     Longitude
//                   </Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.longitude.toFixed(6)}
//                   </Text>

//                   <Text style={styles.coordinateLabel}>
//                     Accuracy
//                   </Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.accuracy != null
//                       ? `${location.coords.accuracy.toFixed(1)} meters`
//                       : "Not available"}
//                   </Text>
//                 </View>
//               )}

//               {!location && !locationLoading && (
//                 <Text style={styles.helperText}>
//                   Allow location access to start tracking.
//                 </Text>
//               )}
//             </View>
//           </>
//         ) : (
//           <>
//             <Text style={styles.welcome}>My Profile</Text>

//             <View style={styles.profileCard}>
//               <View style={styles.avatar}>
//                 <Text style={styles.avatarText}>
//                   {(displayUser?.name || "U").charAt(0).toUpperCase()}
//                 </Text>
//               </View>

//               <Text style={styles.profileName}>
//                 {displayUser?.name || "User"}
//               </Text>

//               <Text style={styles.profileEmail}>
//                 {displayUser?.email || "Email not available"}
//               </Text>

//               <View style={styles.profileDivider} />

//               <Text style={styles.profileInfo}>
//                 Account Information
//               </Text>

//               <Text style={styles.profileLabel}>Name</Text>
//               <Text style={styles.profileValue}>
//                 {displayUser?.name || "Not available"}
//               </Text>

//               <Text style={styles.profileLabel}>Email</Text>
//               <Text style={styles.profileValue}>
//                 {displayUser?.email || "Not available"}
//               </Text>
//             </View>
//           </>
//         )}
//       </ScrollView>

//       {/* Bottom Navigation */}
//       <View style={styles.bottomNavigation}>
//         <Pressable
//           style={[
//             styles.tabButton,
//             activeTab === "home" && styles.activeTab,
//           ]}
//           onPress={() => setActiveTab("home")}
//         >
//           <Text
//             style={[
//               styles.tabText,
//               activeTab === "home" && styles.activeTabText,
//             ]}
//           >
//             Home
//           </Text>
//         </Pressable>

//         <Pressable
//           style={[
//             styles.tabButton,
//             activeTab === "profile" && styles.activeTab,
//           ]}
//           onPress={() => setActiveTab("profile")}
//         >
//           <Text
//             style={[
//               styles.tabText,
//               activeTab === "profile" && styles.activeTabText,
//             ]}
//           >
//             Profile
//           </Text>
//         </Pressable>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F5F8FF",
//   },
//   header: {
//     backgroundColor: "#FFFFFF",
//     paddingHorizontal: 22,
//     paddingVertical: 18,
//     paddingTop: Platform.OS === "android" ? 45 : 18,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E8EEF8",
//   },
//   headerTitle: {
//     fontSize: 21,
//     fontWeight: "800",
//     color: "#0F172A",
//     letterSpacing: 2,
//   },
//   headerSubtitle: {
//     color: "#64748B",
//     fontSize: 12,
//     marginTop: 4,
//   },
//   logoutButton: {
//     backgroundColor: "#FEE2E2",
//     paddingHorizontal: 17,
//     paddingVertical: 10,
//     borderRadius: 10,
//   },
//   logoutText: {
//     color: "#DC2626",
//     fontWeight: "700",
//   },
//   content: {
//     flex: 1,
//   },
//   contentContainer: {
//     padding: 20,
//     paddingBottom: 30,
//   },
//   welcome: {
//     fontSize: 25,
//     fontWeight: "800",
//     color: "#0F172A",
//     marginBottom: 8,
//   },
//   description: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 25,
//   },
//   locationCard: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: 18,
//     padding: 22,
//     borderWidth: 1,
//     borderColor: "#E8EEF8",
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginBottom: 18,
//   },
//   statusRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   statusDot: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     marginRight: 9,
//   },
//   activeDot: {
//     backgroundColor: "#16A34A",
//   },
//   inactiveDot: {
//     backgroundColor: "#F59E0B",
//   },
//   statusText: {
//     color: "#475569",
//     fontSize: 13,
//     flex: 1,
//   },
//   loader: {
//     marginTop: 25,
//   },
//   coordinates: {
//     marginTop: 24,
//     paddingTop: 18,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   coordinateLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 12,
//   },
//   coordinateValue: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginTop: 4,
//   },
//   helperText: {
//     color: "#64748B",
//     fontSize: 13,
//     marginTop: 20,
//   },
//   profileCard: {
//     backgroundColor: "#FFFFFF",
//     padding: 24,
//     borderRadius: 18,
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#E8EEF8",
//     marginTop: 15,
//   },
//   avatar: {
//     width: 75,
//     height: 75,
//     borderRadius: 38,
//     backgroundColor: "#DBEAFE",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   avatarText: {
//     fontSize: 30,
//     color: "#2563EB",
//     fontWeight: "800",
//   },
//   profileName: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0F172A",
//     marginTop: 14,
//   },
//   profileEmail: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 5,
//   },
//   profileDivider: {
//     width: "100%",
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 22,
//   },
//   profileInfo: {
//     alignSelf: "flex-start",
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginBottom: 15,
//   },
//   profileLabel: {
//     alignSelf: "flex-start",
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 12,
//   },
//   profileValue: {
//     alignSelf: "flex-start",
//     fontSize: 15,
//     color: "#0F172A",
//     fontWeight: "600",
//     marginTop: 4,
//   },
//   bottomNavigation: {
//     flexDirection: "row",
//     backgroundColor: "#FFFFFF",
//     borderTopWidth: 1,
//     borderTopColor: "#E8EEF8",
//     paddingVertical: 12,
//     paddingHorizontal: 15,
//   },
//   tabButton: {
//     flex: 1,
//     alignItems: "center",
//     paddingVertical: 12,
//     borderRadius: 12,
//   },
//   activeTab: {
//     backgroundColor: "#DBEAFE",
//   },
//   tabText: {
//     fontSize: 14,
//     color: "#64748B",
//     fontWeight: "600",
//   },
//   activeTabText: {
//     color: "#2563EB",
//     fontWeight: "800",
//   },
// });
// import React, { useEffect, useRef, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Pressable,
//   Animated,
//   ActivityIndicator,
//   Platform,
//   ScrollView,
// } from "react-native";
// import * as Location from "expo-location";
// import { useRouter } from "expo-router";
// import { useAuthStore } from "@/features/auth/store/auth.store";
// import {
//   trackingApi,
//   buildLocationPayload,
// } from "@/features/tracking/api/tracking.api";
// import { MaterialIcons } from "@expo/vector-icons";

// type Tab = "home" | "profile";

// // Minimum gap between uploads. Needed on iOS, where `timeInterval` is ignored.
// const MIN_SEND_INTERVAL_MS = 10_000;

// export default function TrackingScreen() {
//   const router = useRouter();
// const GREEN = "#16A34A";
// const RED = "#DC2626";
//   const [isTracking, setIsTracking] = useState(true);
// const toggleTracking = () => setIsTracking((prev) => !prev);

//   const logout = useAuthStore((state) => state.logout);
//   const user = useAuthStore((state) => state.user);

//   const [activeTab, setActiveTab] = useState<Tab>("home");
//   const [location, setLocation] =
//     useState<Location.LocationObject | null>(null);
//   const [locationStatus, setLocationStatus] =
//     useState("Requesting location permission...");
//   const [locationLoading, setLocationLoading] = useState(true);

//   const logoutScale = useRef(new Animated.Value(1)).current;

//   const displayUser = user as any;

//   // Keep the latest userId in a ref. The tracking effect below runs once ([]),
//   // so reading `userId` directly inside it would be stale.
//   const userId: string | undefined = displayUser?.id ?? displayUser?._id;
//   const userIdRef = useRef<string | undefined>(userId);

//   useEffect(() => {
//     userIdRef.current = userId;
//   }, [userId]);

//   // Throttle + in-flight guard
//   const lastSentRef = useRef(0);
//   const sendingRef = useRef(false);

//   const pushToBackend = async (loc: Location.LocationObject) => {
//     const id = userIdRef.current;
//     if (!id) return; // user not loaded yet

//     const now = Date.now();
//     if (sendingRef.current || now - lastSentRef.current < MIN_SEND_INTERVAL_MS) {
//       return;
//     }

//     sendingRef.current = true;
//     lastSentRef.current = now;

//     try {
//       const payload = buildLocationPayload(loc, id);
//       console.log("PAYLOAD >>>", JSON.stringify(payload, null, 2)); // debug
//       await trackingApi.sendLocation(payload);
//     } catch (error) {
//       // A failed upload must never break the UI
//       console.warn("Failed to send location:", error);
//     } finally {
//       sendingRef.current = false;
//     }
//   };

//   // Request permission and start live location updates
//   useEffect(() => {
//   if (!isTracking) {
//     setLocationStatus("Tracking stopped. Tap the icon to start.");
//     setLocationLoading(false);
//     return;
//   }
//     let subscription: Location.LocationSubscription | null = null;
//     let isMounted = true;

//     const startLocationTracking = async () => {
//       try {
//         setLocationLoading(true);

//         // 1. Is the device GPS / location service switched on?
//         const servicesOn = await Location.hasServicesEnabledAsync();
//         if (!isMounted) return;

//         if (!servicesOn) {
//           setLocationStatus(
//             "Location services are turned off. Please turn on GPS."
//           );
//           setLocationLoading(false);
//           return;
//         }

//         // 2. Permission
//         setLocationStatus("Checking location permission...");

//         const { status } =
//           await Location.requestForegroundPermissionsAsync();

//         if (!isMounted) return;

//         if (status !== "granted") {
//           setLocationStatus(
//             "Location permission denied. Please enable it in settings."
//           );
//           setLocationLoading(false);
//           return;
//         }

//         // 3. First fix
//         setLocationStatus("Getting your current location...");

//         const currentLocation = await Location.getCurrentPositionAsync({
//           accuracy: Location.Accuracy.High,
//         });

//         if (!isMounted) return;

//         setLocation(currentLocation);
//         pushToBackend(currentLocation);
//         setLocationStatus("Live location tracking active");
//         setLocationLoading(false);

//         // 4. Continuous updates
//         const sub = await Location.watchPositionAsync(
//           {
//             accuracy: Location.Accuracy.High,
//             timeInterval: 5000, // Android only
//             distanceInterval: 5, // Android and iOS
//           },
//           (newLocation) => {
//             if (!isMounted) return;
//             setLocation(newLocation);
//             pushToBackend(newLocation);
//             setLocationStatus("Live location tracking active");
//           }
//         );

//         // Screen was closed while awaiting: stop the watcher right away
//         if (!isMounted) {
//           sub.remove();
//         } else {
//           subscription = sub;
//         }
//       } catch (error) {
//         console.error("Location error:", error);

//         if (isMounted) {
//           setLocationStatus("Unable to retrieve location.");
//           setLocationLoading(false);
//         }
//       }
//     };

//     startLocationTracking();

//     return () => {
//       isMounted = false;
//       subscription?.remove();
//     };
//   }, []);

//   const handleLogout = async () => {
//     try {
//       await logout();
//       router.replace("/login");
//     } catch (error) {
//       console.error("Logout failed:", error);
//     }
//   };

//  <MaterialIcons name="online-prediction" size={52} color={isTracking ? GREEN : RED} />
//   const animateLogout = (value: number) => {
//     Animated.spring(logoutScale, {
//       toValue: value,
//       useNativeDriver: Platform.OS !== "web",
//     }).start();
//   };

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>TRACKING</Text>
//           <Text style={styles.headerSubtitle}>Location Management</Text>
//         </View>

//         <Animated.View style={{ transform: [{ scale: logoutScale }] }}>
//           <Pressable
//             style={styles.logoutButton}
//             onPressIn={() => animateLogout(0.94)}
//             onPressOut={() => animateLogout(1)}
//             onPress={handleLogout}
//           >
//             <Text style={styles.logoutText}>Logout</Text>
//           </Pressable>
//         </Animated.View>
//       </View>

//       {/* Main Content */}
//       <ScrollView
//         style={styles.content}
//         contentContainerStyle={styles.contentContainer}
//       >
//         {activeTab === "home" ? (
//           <>
//             <Text style={styles.welcome}>
//               Welcome{displayUser?.name ? `, ${displayUser.name}` : ""}!
//             </Text>

//             <Text style={styles.description}>
//               Your live location tracking dashboard.
//             </Text>

//             {/* Location Status */}
//             <View style={styles.locationCard}>
//               <Text style={styles.cardTitle}>Location Status</Text>

//               <View style={styles.statusRow}>
//                 <View
//                   style={[
//                     styles.statusDot,
//                     location ? styles.activeDot : styles.inactiveDot,
//                   ]}
//                 />
//                 <Text style={styles.statusText}>{locationStatus}</Text>
//               </View>

//               {locationLoading && (
//                 <ActivityIndicator
//                   size="large"
//                   color="#2563EB"
//                   style={styles.loader}
//                 />
//               )}

//               {location && (
//                 <View style={styles.coordinates}>
//                   <Text style={styles.coordinateLabel}>Latitude</Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.latitude.toFixed(6)}
//                   </Text>

//                   <Text style={styles.coordinateLabel}>Longitude</Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.longitude.toFixed(6)}
//                   </Text>

//                   <Text style={styles.coordinateLabel}>Accuracy</Text>
//                   <Text style={styles.coordinateValue}>
//                     {location.coords.accuracy != null
//                       ? `${location.coords.accuracy.toFixed(1)} meters`
//                       : "Not available"}
//                   </Text>
//                 </View>
//               )}

//               {!location && !locationLoading && (
//                 <Text style={styles.helperText}>
//                   Allow location access to start tracking.
//                 </Text>
//               )}
//             </View>
//           </>
//         ) : (
//           <>
//             <Text style={styles.welcome}>My Profile</Text>

//             <View style={styles.profileCard}>
//               <View style={styles.avatar}>
//                 <Text style={styles.avatarText}>
//                   {(displayUser?.name || "U").charAt(0).toUpperCase()}
//                 </Text>
//               </View>

//               <Text style={styles.profileName}>
//                 {displayUser?.name || "User"}
//               </Text>

//               <Text style={styles.profileEmail}>
//                 {displayUser?.email || "Email not available"}
//               </Text>

//               <View style={styles.profileDivider} />

//               <Text style={styles.profileInfo}>Account Information</Text>

//               <Text style={styles.profileLabel}>Name</Text>
//               <Text style={styles.profileValue}>
//                 {displayUser?.name || "Not available"}
//               </Text>

//               <Text style={styles.profileLabel}>Email</Text>
//               <Text style={styles.profileValue}>
//                 {displayUser?.email || "Not available"}
//               </Text>
//             </View>
//           </>
//         )}
//       </ScrollView>

//       {/* Bottom Navigation */}
//       <View style={styles.bottomNavigation}>
//         <Pressable
//           style={[
//             styles.tabButton,
//             activeTab === "home" && styles.activeTab,
//           ]}
//           onPress={() => setActiveTab("home")}
//         >
//           <Text
//             style={[
//               styles.tabText,
//               activeTab === "home" && styles.activeTabText,
//             ]}
//           >
//             Home
//           </Text>
//         </Pressable>

//         <Pressable
//           style={[
//             styles.tabButton,
//             activeTab === "profile" && styles.activeTab,
//           ]}
//           onPress={() => setActiveTab("profile")}
//         >
//           <Text
//             style={[
//               styles.tabText,
//               activeTab === "profile" && styles.activeTabText,
//             ]}
//           >
//             Profile
//           </Text>
//         </Pressable>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F5F8FF",
//   },
//   header: {
//     backgroundColor: "#FFFFFF",
//     paddingHorizontal: 22,
//     paddingVertical: 18,
//     paddingTop: Platform.OS === "android" ? 45 : 18,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E8EEF8",
//   },
//   headerTitle: {
//     fontSize: 21,
//     fontWeight: "800",
//     color: "#0F172A",
//     letterSpacing: 2,
//   },
//   headerSubtitle: {
//     color: "#64748B",
//     fontSize: 12,
//     marginTop: 4,
//   },
//   logoutButton: {
//     backgroundColor: "#FEE2E2",
//     paddingHorizontal: 17,
//     paddingVertical: 10,
//     borderRadius: 10,
//   },
//   logoutText: {
//     color: "#DC2626",
//     fontWeight: "700",
//   },
//   content: {
//     flex: 1,
//   },
//   contentContainer: {
//     padding: 20,
//     paddingBottom: 30,
//   },
//   welcome: {
//     fontSize: 25,
//     fontWeight: "800",
//     color: "#0F172A",
//     marginBottom: 8,
//   },
//   description: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 25,
//   },
//   locationCard: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: 18,
//     padding: 22,
//     borderWidth: 1,
//     borderColor: "#E8EEF8",
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginBottom: 18,
//   },
//   statusRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   statusDot: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     marginRight: 9,
//   },
//   activeDot: {
//     backgroundColor: "#16A34A",
//   },
//   inactiveDot: {
//     backgroundColor: "#F59E0B",
//   },
//   statusText: {
//     color: "#475569",
//     fontSize: 13,
//     flex: 1,
//   },
//   loader: {
//     marginTop: 25,
//   },
//   coordinates: {
//     marginTop: 24,
//     paddingTop: 18,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   coordinateLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 12,
//   },
//   coordinateValue: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginTop: 4,
//   },
//   helperText: {
//     color: "#64748B",
//     fontSize: 13,
//     marginTop: 20,
//   },
//   profileCard: {
//     backgroundColor: "#FFFFFF",
//     padding: 24,
//     borderRadius: 18,
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#E8EEF8",
//     marginTop: 15,
//   },
//   avatar: {
//     width: 75,
//     height: 75,
//     borderRadius: 38,
//     backgroundColor: "#DBEAFE",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   avatarText: {
//     fontSize: 30,
//     color: "#2563EB",
//     fontWeight: "800",
//   },
//   profileName: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0F172A",
//     marginTop: 14,
//   },
//   profileEmail: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 5,
//   },
//   profileDivider: {
//     width: "100%",
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 22,
//   },
//   profileInfo: {
//     alignSelf: "flex-start",
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0F172A",
//     marginBottom: 15,
//   },
//   profileLabel: {
//     alignSelf: "flex-start",
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 12,
//   },
//   profileValue: {
//     alignSelf: "flex-start",
//     fontSize: 15,
//     color: "#0F172A",
//     fontWeight: "600",
//     marginTop: 4,
//   },
//   bottomNavigation: {
//     flexDirection: "row",
//     backgroundColor: "#FFFFFF",
//     borderTopWidth: 1,
//     borderTopColor: "#E8EEF8",
//     paddingVertical: 12,
//     paddingHorizontal: 15,
//   },
//   tabButton: {
//     flex: 1,
//     alignItems: "center",
//     paddingVertical: 12,
//     borderRadius: 12,
//   },
//   activeTab: {
//     backgroundColor: "#DBEAFE",
//   },
//   tabText: {
//     fontSize: 14,
//     color: "#64748B",
//     fontWeight: "600",
//   },
//   activeTabText: {
//     color: "#2563EB",
//     fontWeight: "800",
//   },
// });



import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import {
  trackingApi,
  buildLocationPayload,
} from "@/features/tracking/api/tracking.api";
import { userApi } from "@/features/users/api/user.api";

type Tab = "home" | "profile";

// Minimum gap between uploads. Needed on iOS, where `timeInterval` is ignored.
const MIN_SEND_INTERVAL_MS = 10_000;

// Hand colours
const GREEN = "#16A34A";
const RED = "#DC2626";

export default function TrackingScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();

  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const [activeTab, setActiveTab] = useState<Tab>(tab === "profile" ? "profile" : "home");
  const [location, setLocation] =
    useState<Location.LocationObject | null>(null);
  const [locationStatus, setLocationStatus] =
    useState("Requesting location permission...");
  const [locationLoading, setLocationLoading] = useState(true);

  // NEW: true = tracking (green hand), false = stopped (red hand)
  const [isTracking, setIsTracking] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const logoutScale = useRef(new Animated.Value(1)).current;

  const displayUser = user as any;

  // Keep the latest userId in a ref. The tracking effect below only re-runs when
  // `isTracking` changes, so reading `userId` directly inside it would be stale.
  const userId: string | undefined = displayUser?.id ?? displayUser?._id;
  const userIdRef = useRef<string | undefined>(userId);

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  // Throttle + in-flight guard
  const lastSentRef = useRef(0);
  const sendingRef = useRef(false);

  const pushToBackend = async (loc: Location.LocationObject) => {
    const id = userIdRef.current;
    if (!id) return; // user not loaded yet

    const now = Date.now();
    if (sendingRef.current || now - lastSentRef.current < MIN_SEND_INTERVAL_MS) {
      return;
    }

    sendingRef.current = true;
    lastSentRef.current = now;

    try {
      const payload = buildLocationPayload(loc, id);
      console.log("PAYLOAD >>>", JSON.stringify(payload, null, 2)); // debug
      await trackingApi.sendLocation(payload);
    } catch (error) {
      // A failed upload must never break the UI
      console.warn("Failed to send location:", error);
    } finally {
      sendingRef.current = false;
    }
  };

  // Start / stop live location updates whenever `isTracking` changes
  useEffect(() => {
    // Hand is RED: do not track. The cleanup of the previous run has
    // already removed the GPS watcher.
    if (!isTracking) {
      setLocationStatus("Tracking stopped. Tap the icon to start.");
      setLocationLoading(false);
      return;
    }

    let subscription: Location.LocationSubscription | null = null;
    let isMounted = true; // becomes false on stop or unmount

    lastSentRef.current = 0; // let the first fix upload immediately

    const startLocationTracking = async () => {
      try {
        setLocationLoading(true);

        // 1. Is the device GPS / location service switched on?
        const servicesOn = await Location.hasServicesEnabledAsync();
        if (!isMounted) return;

        if (!servicesOn) {
          setLocationStatus(
            "Location services are turned off. Please turn on GPS."
          );
          setLocationLoading(false);
          return;
        }

        // 2. Permission
        setLocationStatus("Checking location permission...");

        const { status } =
          await Location.requestForegroundPermissionsAsync();

        if (!isMounted) return;

        if (status !== "granted") {
          setLocationStatus(
            "Location permission denied. Please enable it in settings."
          );
          setLocationLoading(false);
          return;
        }

        // 3. First fix
        setLocationStatus("Getting your current location...");

        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        if (!isMounted) return;

        setLocation(currentLocation);
        pushToBackend(currentLocation);
        setLocationStatus("Live location tracking active");
        setLocationLoading(false);

        // 4. Continuous updates
        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000, // Android only
            distanceInterval: 5, // Android and iOS
          },
          (newLocation) => {
            if (!isMounted) return;
            setLocation(newLocation);
            pushToBackend(newLocation);
            setLocationStatus("Live location tracking active");
          }
        );

        // Stopped or closed while we were awaiting: remove the watcher right away
        if (!isMounted) {
          sub.remove();
        } else {
          subscription = sub;
        }
      } catch (error) {
        console.error("Location error:", error);

        if (isMounted) {
          setLocationStatus("Unable to retrieve location.");
          setLocationLoading(false);
        }
      }
    };

    startLocationTracking();

    // Runs when the hand is toggled OFF or the screen closes
    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, [isTracking]);

  const toggleTracking = () => setIsTracking((prev) => !prev);

  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess("");

    if (!user?.id) {
      setPasswordError("Your authenticated user could not be identified.");
      return;
    }
    if (!currentPassword || newPassword.length < 6) {
      setPasswordError("Enter your current password and a new password of at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new password and confirmation do not match.");
      return;
    }

    try {
      setPasswordLoading(true);
      await userApi.updatePassword(user.id, { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password changed successfully.");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Unable to change your password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const animateLogout = (value: number) => {
    Animated.spring(logoutScale, {
      toValue: value,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>TRACKING</Text>
          <Text style={styles.headerSubtitle}>Location Management</Text>
        </View>

        <Animated.View style={{ transform: [{ scale: logoutScale }] }}>
          <Pressable
            style={styles.logoutButton}
            onPressIn={() => animateLogout(0.94)}
            onPressOut={() => animateLogout(1)}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </Animated.View>
      </View>

      {/* Main Content */}
      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      >
        {activeTab === "home" ? (
          <>
            <Text style={styles.welcome}>
              Welcome{displayUser?.name ? `, ${displayUser.name}` : ""}!
            </Text>

            <Text style={styles.description}>
              Your live location tracking dashboard.
            </Text>

            {/* NEW: Hand toggle (green = tracking, red = not tracking) */}
            <View style={styles.handCard}>
              <Pressable
                onPress={toggleTracking}
                accessibilityRole="button"
                accessibilityLabel={
                  isTracking ? "Stop tracking" : "Start tracking"
                }
                style={({ pressed }) => [
                  styles.handButton,
                  isTracking ? styles.handOn : styles.handOff,
                  pressed && styles.handPressed,
                ]}
              >
                <MaterialIcons
                  name="online-prediction"
                  size={52}
                  color={isTracking ? GREEN : RED}
                />
              </Pressable>

              <Text
                style={[
                  styles.handLabel,
                  { color: isTracking ? GREEN : RED },
                ]}
              >
                {isTracking ? "Tracking ON" : "Tracking OFF"}
              </Text>
              <Text style={styles.handHint}>
                {isTracking
                  ? "Tap the icon to stop tracking"
                  : "Tap the icon to start tracking"}
              </Text>
            </View>

            {/* Location Status */}
            <View style={styles.locationCard}>
              <Text style={styles.cardTitle}>Location Status</Text>

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    !isTracking
                      ? styles.stoppedDot
                      : location
                      ? styles.activeDot
                      : styles.inactiveDot,
                  ]}
                />
                <Text style={styles.statusText}>{locationStatus}</Text>
              </View>

              {locationLoading && (
                <ActivityIndicator
                  size="large"
                  color="#2563EB"
                  style={styles.loader}
                />
              )}

              {location && (
                <View style={styles.coordinates}>
                  <Text style={styles.coordinateLabel}>Latitude</Text>
                  <Text style={styles.coordinateValue}>
                    {location.coords.latitude.toFixed(6)}
                  </Text>

                  <Text style={styles.coordinateLabel}>Longitude</Text>
                  <Text style={styles.coordinateValue}>
                    {location.coords.longitude.toFixed(6)}
                  </Text>

                  <Text style={styles.coordinateLabel}>Accuracy</Text>
                  <Text style={styles.coordinateValue}>
                    {location.coords.accuracy != null
                      ? `${location.coords.accuracy.toFixed(1)} meters`
                      : "Not available"}
                  </Text>
                </View>
              )}

              {!location && !locationLoading && isTracking && (
                <Text style={styles.helperText}>
                  Allow location access to start tracking.
                </Text>
              )}
            </View>
          </>
        ) : (
          <>
            <Text style={styles.welcome}>My Profile</Text>

            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(displayUser?.name || "U").charAt(0).toUpperCase()}
                </Text>
              </View>

              <Text style={styles.profileName}>
                {displayUser?.name || "User"}
              </Text>

              <Text style={styles.profileEmail}>
                {displayUser?.email || "Email not available"}
              </Text>

              <View style={styles.profileDivider} />

              <Text style={styles.profileInfo}>Account Information</Text>

              <Text style={styles.profileLabel}>Name</Text>
              <Text style={styles.profileValue}>
                {displayUser?.name || "Not available"}
              </Text>

              <Text style={styles.profileLabel}>Email</Text>
              <Text style={styles.profileValue}>
                {displayUser?.email || "Not available"}
              </Text>

              <View style={styles.passwordSection}>
                <Text style={styles.profileInfo}>Change Password</Text>
                <Text style={styles.passwordLabel}>Current password</Text>
                <TextInput
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  style={styles.passwordInput}
                  placeholder="Enter current password"
                  placeholderTextColor="#94A3B8"
                />
                <Text style={styles.passwordLabel}>New password</Text>
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  style={styles.passwordInput}
                  placeholder="At least 6 characters"
                  placeholderTextColor="#94A3B8"
                />
                <Text style={styles.passwordLabel}>Confirm new password</Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  style={styles.passwordInput}
                  placeholder="Repeat new password"
                  placeholderTextColor="#94A3B8"
                />
                {Boolean(passwordError) && <Text style={styles.passwordError}>{passwordError}</Text>}
                {Boolean(passwordSuccess) && <Text style={styles.passwordSuccess}>{passwordSuccess}</Text>}
                <Pressable
                  style={[styles.passwordButton, passwordLoading && styles.passwordButtonDisabled]}
                  onPress={() => void handleChangePassword()}
                  disabled={passwordLoading}
                >
                  {passwordLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.passwordButtonText}>Change Password</Text>}
                </Pressable>
              </View>
            </View>
          </>
        )}
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <Pressable
          style={[
            styles.tabButton,
            activeTab === "home" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("home")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "home" && styles.activeTabText,
            ]}
          >
            Home
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabButton,
            activeTab === "profile" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("profile")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "profile" && styles.activeTabText,
            ]}
          >
            Profile
          </Text>
        </Pressable>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FF",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 22,
    paddingVertical: 18,
    paddingTop: Platform.OS === "android" ? 45 : 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E8EEF8",
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 2,
  },
  headerSubtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 10,
  },
  logoutText: {
    color: "#DC2626",
    fontWeight: "700",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 120,
  },
  welcome: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 25,
  },

  // ---- Hand toggle ----
  handCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E8EEF8",
    alignItems: "center",
    marginBottom: 20,
  },
  handButton: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
  },
  handOn: {
    backgroundColor: "#DCFCE7",
    borderColor: GREEN,
  },
  handOff: {
    backgroundColor: "#FEE2E2",
    borderColor: RED,
  },
  handPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  handLabel: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 14,
  },
  handHint: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  locationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E8EEF8",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 18,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 9,
  },
  activeDot: {
    backgroundColor: "#16A34A",
  },
  inactiveDot: {
    backgroundColor: "#F59E0B",
  },
  stoppedDot: {
    backgroundColor: "#DC2626",
  },
  statusText: {
    color: "#475569",
    fontSize: 13,
    flex: 1,
  },
  loader: {
    marginTop: 25,
  },
  coordinates: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  coordinateLabel: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 12,
  },
  coordinateValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 4,
  },
  helperText: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 20,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EEF8",
    marginTop: 15,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 30,
    color: "#2563EB",
    fontWeight: "800",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 14,
  },
  profileEmail: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },
  profileDivider: {
    width: "100%",
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 22,
  },
  profileInfo: {
    alignSelf: "flex-start",
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 15,
  },
  profileLabel: {
    alignSelf: "flex-start",
    fontSize: 12,
    color: "#64748B",
    marginTop: 12,
  },
  profileValue: {
    alignSelf: "flex-start",
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "600",
    marginTop: 4,
  },
  passwordSection: {
    width: "100%",
    marginTop: 26,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  passwordLabel: {
    alignSelf: "flex-start",
    fontSize: 12,
    color: "#64748B",
    marginTop: 12,
    marginBottom: 6,
  },
  passwordInput: {
    width: "100%",
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 13,
    color: "#0F172A",
    fontSize: 14,
  },
  passwordError: {
    alignSelf: "flex-start",
    color: "#DC2626",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  passwordSuccess: {
    alignSelf: "flex-start",
    color: "#16A34A",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  passwordButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563EB",
    borderRadius: 10,
    marginTop: 16,
  },
  passwordButtonDisabled: {
    opacity: 0.7,
  },
  passwordButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  bottomNavigation: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8EEF8",
    paddingVertical: 12,
    paddingHorizontal: 15,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: "#DBEAFE",
  },
  tabText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#2563EB",
    fontWeight: "800",
  },
});
