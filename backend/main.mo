import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  // Access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Profile = {
    name : Text;
    // Add additional user metadata if needed
  };

  // Data structures
  let profiles = Map.empty<Text, Profile>();
  let attendanceRecords = List.empty<AttendanceRecord>();
  let nfcCards = Map.empty<Text, Text>(); // NFC cardId -> userId
  let biometricIds = Map.empty<Text, Text>(); // biometricId -> userId

  type AttendanceRecord = {
    userId : Text;
    timestamp : Time.Time;
    method : AttendanceMethod;
  };

  type AttendanceMethod = {
    #nfcCard;
    #biometric;
  };

  // User management functions (students)
  public shared ({ caller }) func registerUser(id : Text, name : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can register users");
    };

    if (profiles.containsKey(id)) {
      Runtime.trap("User already exists");
    };

    profiles.add(id, { name });
  };

  public query ({ caller }) func getProfile(id : Text) : async Profile {
    switch (profiles.get(id)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) { profile };
    };
  };

  // Attendance functions
  public shared ({ caller }) func assignNfcCard(userId : Text, cardId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can assign NFC cards");
    };

    if (not profiles.containsKey(userId)) {
      Runtime.trap("User does not exist. Please ensure the user is registered.");
    };

    if (cardId == "") {
      Runtime.trap("Invalid card ID. Card ID cannot be empty.");
    };

    nfcCards.add(cardId, userId);
  };

  public shared ({ caller }) func assignBiometricId(userId : Text, biometricId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can assign biometric IDs");
    };

    if (not profiles.containsKey(userId)) {
      Runtime.trap("User does not exist. Please ensure the user is registered.");
    };

    if (biometricId == "") {
      Runtime.trap("Invalid biometric ID. Biometric ID cannot be empty.");
    };

    biometricIds.add(biometricId, userId);
  };

  public shared ({ caller }) func markAttendanceByNfc(cardId : Text) : async () {
    let userId = switch (nfcCards.get(cardId)) {
      case (null) { Runtime.trap("Card not registered. Please contact your administrator.") };
      case (?userId) { userId };
    };

    markAttendance(userId, #nfcCard);
  };

  public shared ({ caller }) func markAttendanceByBiometric(biometricId : Text) : async () {
    let userId = switch (biometricIds.get(biometricId)) {
      case (null) { Runtime.trap("Biometric ID not registered. Please contact your administrator.") };
      case (?userId) { userId };
    };

    markAttendance(userId, #biometric);
  };

  func markAttendance(userId : Text, method : AttendanceMethod) {
    if (not profiles.containsKey(userId)) {
      Runtime.trap("User does not exist. Please ensure the user is registered.");
    };

    let record = {
      userId;
      timestamp = Time.now();
      method;
    };

    attendanceRecords.add(record);
  };

  // Query functions
  public query ({ caller }) func getAttendanceByUserId(userId : Text) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance records");
    };

    if (not profiles.containsKey(userId)) {
      Runtime.trap("User does not exist");
    };

    attendanceRecords.filter(func(record) { record.userId == userId }).toArray();
  };

  public query ({ caller }) func getAttendanceByDate(startTime : Time.Time, endTime : Time.Time) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance records");
    };

    attendanceRecords.filter(func(record) { record.timestamp >= startTime and record.timestamp <= endTime }).toArray();
  };

  // NFC Card and Biometric ID verification functions
  public query ({ caller }) func verifyNfcCard(cardId : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can verify NFC cards");
    };

    switch (nfcCards.get(cardId)) {
      case (null) { Runtime.trap("Card not registered. Please contact your administrator.") };
      case (?userId) { userId };
    };
  };

  public query ({ caller }) func verifyBiometricId(biometricId : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can verify biometric IDs");
    };

    switch (biometricIds.get(biometricId)) {
      case (null) { Runtime.trap("Biometric ID not registered. Please contact your administrator.") };
      case (?userId) { userId };
    };
  };

  // Profiles
  public query ({ caller }) func getAllProfiles() : async [Profile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all profiles");
    };

    profiles.values().toArray();
  };

  public query ({ caller }) func getAllAttendanceRecords() : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all attendance records");
    };

    attendanceRecords.toArray();
  };

  // Attendance statistics
  func getAttendanceCountInPeriod(timePeriod : Time.Time) : Nat {
    let now = Time.now();
    attendanceRecords.filter(
      func(record) { record.timestamp > (now - timePeriod) }
    ).toArray().size();
  };

  public query ({ caller }) func getRecentDayAttendanceCount() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance count");
    };

    getAttendanceCountInPeriod(86_400_000_000_000); // 24 hours
  };

  public query ({ caller }) func getRecentWeekAttendanceCount() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance count");
    };

    getAttendanceCountInPeriod(604_800_000_000_000); // 7 days
  };

  public query ({ caller }) func getRecentMonthAttendanceCount() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance count");
    };

    getAttendanceCountInPeriod(2_592_000_000_000_000); // 30 days
  };

  // Attendance filtering by method
  public query ({ caller }) func getAttendanceByMethod(method : AttendanceMethod) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance records");
    };

    attendanceRecords.filter(func(record) { record.method == method }).toArray();
  };

  // Attendance analytics (admin only)
  public query ({ caller }) func getAttendanceStats() : async {
    totalRecords : Nat;
    recentDayCount : Nat;
    recentWeekCount : Nat;
    recentMonthCount : Nat;
    nfcUsageCount : Nat;
    biometricUsageCount : Nat;
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance stats");
    };

    let totalRecords = attendanceRecords.toArray().size();
    let recentDayCount = getAttendanceCountInPeriod(86_400_000_000_000);
    let recentWeekCount = getAttendanceCountInPeriod(604_800_000_000_000);
    let recentMonthCount = getAttendanceCountInPeriod(2_592_000_000_000_000);

    let nfcUsageCount = attendanceRecords.filter(func(record) { record.method == #nfcCard }).toArray().size();
    let biometricUsageCount = attendanceRecords.filter(func(record) { record.method == #biometric }).toArray().size();

    {
      totalRecords;
      recentDayCount;
      recentWeekCount;
      recentMonthCount;
      nfcUsageCount;
      biometricUsageCount;
    };
  };

  // Attendance filtering by date and method
  public query ({ caller }) func getFilteredAttendanceRecords(startTime : Time.Time, endTime : Time.Time, method : AttendanceMethod) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance records");
    };

    attendanceRecords.filter(
      func(record) {
        record.timestamp >= startTime and record.timestamp <= endTime and record.method == method
      }
    ).toArray();
  };

  public query ({ caller }) func getUserStats() : async {
    totalUsers : Nat;
    nfcRegistered : Nat;
    biometricRegistered : Nat;
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view user stats");
    };

    let totalUsers = profiles.toArray().size();
    let nfcRegistered = nfcCards.toArray().size();
    let biometricRegistered = biometricIds.toArray().size();

    {
      totalUsers;
      nfcRegistered;
      biometricRegistered;
    };
  };

  // NFC Card and Biometric ID deactivation
  public shared ({ caller }) func deactivateNfcCard(cardId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can deactivate NFC cards");
    };

    if (not nfcCards.containsKey(cardId)) {
      Runtime.trap("Card not registered. Please contact your administrator.");
    };

    nfcCards.remove(cardId);
  };

  public shared ({ caller }) func deactivateBiometricId(biometricId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can deactivate biometric IDs");
    };

    if (not biometricIds.containsKey(biometricId)) {
      Runtime.trap("Biometric ID not registered. Please contact your administrator.");
    };

    biometricIds.remove(biometricId);
  };

  // Attendance analytics by user (admin only)
  public query ({ caller }) func getUserAttendanceStats(userId : Text, startTime : Time.Time, endTime : Time.Time) : async {
    totalRecords : Nat;
    presentCount : Nat;
    absentCount : Nat;
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance stats");
    };

    if (not profiles.containsKey(userId)) {
      Runtime.trap("User does not exist");
    };

    let filteredRecords = attendanceRecords.filter(func(record) { record.userId == userId and record.timestamp >= startTime and record.timestamp <= endTime });
    let totalRecords = filteredRecords.toArray().size();
    let presentCount = totalRecords; // Assume all records are present
    let absentCount = 0; // No absent records for now

    {
      totalRecords;
      presentCount;
      absentCount;
    };
  };

  // Attendance filtering by method and period
  public query ({ caller }) func getByMethodAndPeriod(method : AttendanceMethod, startTime : Time.Time, endTime : Time.Time) : async [AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view attendance records");
    };

    attendanceRecords.filter(
      func(record) {
        record.method == method and record.timestamp >= startTime and record.timestamp <= endTime
      }
    ).toArray();
  };

  // NFC Card and Biometric ID existence checks
  public query ({ caller }) func nfcCardExists(cardId : Text) : async Bool {
    nfcCards.containsKey(cardId);
  };

  public query ({ caller }) func biometricIdExists(biometricId : Text) : async Bool {
    biometricIds.containsKey(biometricId);
  };

  // NFC Card and Biometric ID mapping functions
  public query ({ caller }) func getUserByNfcCard(cardId : Text) : async ?{ id : Text; name : Text } {
    switch (nfcCards.get(cardId)) {
      case (null) { null };
      case (?userId) {
        switch (profiles.get(userId)) {
          case (null) { null };
          case (?profile) {
            ?{
              id = userId;
              name = profile.name;
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getUserByBiometricId(biometricId : Text) : async ?{ id : Text; name : Text } {
    switch (biometricIds.get(biometricId)) {
      case (null) { null };
      case (?userId) {
        switch (profiles.get(userId)) {
          case (null) { null };
          case (?profile) {
            ?{
              id = userId;
              name = profile.name;
            };
          };
        };
      };
    };
  };

  // Additional functions (admin-only)
  public query ({ caller }) func getAllNfcCards() : async [(Text, Text)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view NFC cards");
    };

    nfcCards.toArray();
  };

  public query ({ caller }) func getAllBiometricIds() : async [(Text, Text)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view biometric IDs");
    };

    biometricIds.toArray();
  };
};
