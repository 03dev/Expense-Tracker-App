import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome6';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';

// 1. Define Colors (Replace this with your actual theme file import)
const Colors = {
  background: '#18181b', // Dark zinc
  card: '#27272a',
  textPrimary: '#ffffff',
  textSecondary: '#a3a3a3',
  border: '#3f3f46',
  accent: '#3b82f6', // Indigo/Blue
  surface: '#18181b'
};

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      
      {/* --- Header Section --- */}
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* --- Content List Area --- */}
      <View style={styles.listContainer}>
        
        {/* User Profile Card */}
        <TouchableOpacity 
          style={styles.card}
          activeOpacity={0.7}
          onPress={() => console.log('Profile pressed')}
        >
          <FontAwesome name="circle-user" size={20} color={Colors.textSecondary} />
          <View style={styles.textContainer}>
            <Text style={styles.titleText}>Update profile</Text>
            <Text style={styles.emailSub}>dev@example.com</Text>
          </View>
          <View style={styles.toggleCircle} /> 
        </TouchableOpacity>

        {/* Change Password Card */}
        <TouchableOpacity 
           style={styles.card}
           activeOpacity={0.7}
           onPress={() => console.log('Change Password pressed')}
        >
          <FontAwesome name="key" size={18} color={Colors.textSecondary} />
          <View style={styles.textContainer}>
            <Text style={styles.titleText}>Change password</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.border} />
        </TouchableOpacity>

         {/* Notification Settings Card */}
         <TouchableOpacity
           style={styles.card}
           activeOpacity={0.7}
           onPress={() => console.log('Notifications pressed')}
        >
          <Ionicons name="notifications" size={20} color={Colors.textSecondary} />
          <View style={styles.textContainer}>
            <Text style={styles.titleText}>Notifications</Text>
          </View>
          {/* Simple Toggle Visual */}
          <View style={styles.switchToggle}>
            <View style={styles.switchHandle} />
          </View>
        </TouchableOpacity>

      </View>

      {/* --- Footer Action Area --- */}
      <View style={styles.footerContainer}>
        <TouchableOpacity 
          onPress={() => router.replace('/login')} // Update this to your actual login route
          style={styles.logoutButton}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
  },
  headerContainer: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 16,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  emailSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  toggleCircle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.border, 
  },
  switchToggle: {
    width: 44,
    height: 24,
    backgroundColor: Colors.accent, 
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchHandle: {
    width: 20,
    height: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignSelf: 'flex-end',
  },
  footerContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  logoutButton: {
    height: 56,
    backgroundColor: Colors.accent,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});