/**
 * Buzz Buddy BAC Calculator - iPhone App Version
 * 
 * This is a React Native component structure for an iOS app.
 * 
 * TO RUN THIS AS AN iOS APP:
 * 1. Install React Native CLI: npm install -g react-native-cli
 * 2. Create new project: npx react-native init BuzzBuddyApp
 * 3. Replace App.js with this code
 * 4. Install dependencies: npm install react-native-chart-kit react-native-svg
 * 5. For iOS: cd ios && pod install
 * 6. Run: npx react-native run-ios
 * 
 * ALTERNATIVE - Expo (Easier):
 * 1. Install Expo CLI: npm install -g expo-cli
 * 2. Create project: expo init BuzzBuddyApp
 * 3. Replace App.js with this code
 * 4. Install deps: expo install react-native-chart-kit react-native-svg
 * 5. Run: expo start
 */

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function BuzzBuddyApp() {
  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('150');
  const [drinks, setDrinks] = useState([]);
  const [currentBAC, setCurrentBAC] = useState(0);
  
  // Drink defaults
  const drinkDefaults = {
    beer: { volume: 12, abv: 5.0, emoji: '🍺' },
    wine: { volume: 5, abv: 12.0, emoji: '🍷' },
    mixed: { volume: 8, abv: 20.0, emoji: '🍸' }
  };

  const addDrink = (type) => {
    const defaults = drinkDefaults[type];
    const newDrink = {
      id: Date.now(),
      type,
      volume: defaults.volume,
      abv: defaults.abv,
      time: new Date(),
      emoji: defaults.emoji
    };
    
    setDrinks([...drinks, newDrink]);
  };

  const removeDrink = (id) => {
    setDrinks(drinks.filter(drink => drink.id !== id));
  };

  const calculateBAC = () => {
    if (drinks.length === 0) return 0;
    
    const w = parseFloat(weight);
    const r = gender === 'male' ? 0.68 : 0.55;
    const mostRecentDrink = drinks.sort((a, b) => b.time - a.time)[0];
    const referenceTime = mostRecentDrink.time;
    
    let totalAlcohol = 0;
    
    drinks.forEach(drink => {
      if (drink.time <= referenceTime) {
        const alcoholGrams = (drink.volume * drink.abv / 100) * 23.36;
        const hoursElapsed = (referenceTime - drink.time) / (1000 * 60 * 60);
        const remainingAlcohol = Math.max(0, alcoholGrams - (hoursElapsed * 4.5));
        totalAlcohol += remainingAlcohol;
      }
    });

    const bac = (totalAlcohol / (w * 453.592 * r)) * 100;
    return Math.max(0, bac);
  };

  const calculateTimeToLimit = () => {
    const bac = calculateBAC();
    if (bac <= 0.08) return 0;
    
    // Simplified calculation - in real app, use more precise method
    const excessBAC = bac - 0.08;
    const hoursNeeded = excessBAC / 0.015; // ~0.015% per hour elimination
    return Math.ceil(hoursNeeded * 60); // Return minutes
  };

  const openRideApp = (app) => {
    const urls = {
      uber: 'uber://',
      lyft: 'lyft://'
    };
    
    Linking.canOpenURL(urls[app]).then(supported => {
      if (supported) {
        Linking.openURL(urls[app]);
      } else {
        // Fallback to web
        const webUrls = {
          uber: 'https://uber.com',
          lyft: 'https://lyft.com'
        };
        Linking.openURL(webUrls[app]);
      }
    });
  };

  const getBACStatus = () => {
    const bac = calculateBAC();
    if (bac < 0.01) return { text: 'Sober', color: '#48bb78' };
    if (bac < 0.08) return { text: 'Buzzed', color: '#ed8936' };
    return { text: 'Drunk', color: '#f56565' };
  };

  const getChartData = () => {
    if (drinks.length === 0) return null;
    
    const startTime = Math.min(...drinks.map(d => d.time));
    const endTime = startTime + (8 * 60 * 60 * 1000); // 8 hours
    
    const data = [];
    const labels = [];
    
    for (let time = startTime; time <= endTime; time += (30 * 60 * 1000)) { // 30 min intervals
      const timePoint = new Date(time);
      const bac = calculateBACAtTime(timePoint);
      data.push(bac);
      labels.push(timePoint.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }));
    }
    
    return {
      labels: labels.filter((_, i) => i % 2 === 0), // Show every other label
      datasets: [{
        data: data.filter((_, i) => i % 2 === 0),
        strokeWidth: 3,
        color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
      }]
    };
  };

  const calculateBACAtTime = (targetTime) => {
    const w = parseFloat(weight);
    const r = gender === 'male' ? 0.68 : 0.55;
    let totalAlcohol = 0;
    
    drinks.forEach(drink => {
      if (drink.time <= targetTime) {
        const alcoholGrams = (drink.volume * drink.abv / 100) * 23.36;
        const hoursElapsed = (targetTime - drink.time) / (1000 * 60 * 60);
        const remainingAlcohol = Math.max(0, alcoholGrams - (hoursElapsed * 4.5));
        totalAlcohol += remainingAlcohol;
      }
    });

    const bac = (totalAlcohol / (w * 453.592 * r)) * 100;
    return Math.max(0, bac);
  };

  useEffect(() => {
    setCurrentBAC(calculateBAC());
  }, [drinks, weight, gender]);

  const status = getBACStatus();
  const timeToLimit = calculateTimeToLimit();
  const chartData = getChartData();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🍺 Buzz Buddy</Text>
          <Text style={styles.disclaimer}>Educational purposes only. Do not drive under the influence.</Text>
        </View>

        {/* User Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender:</Text>
              <View style={styles.segmentedControl}>
                <TouchableOpacity 
                  style={[styles.segment, gender === 'male' && styles.activeSegment]}
                  onPress={() => setGender('male')}
                >
                  <Text style={[styles.segmentText, gender === 'male' && styles.activeSegmentText]}>Male</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.segment, gender === 'female' && styles.activeSegment]}
                  onPress={() => setGender('female')}
                >
                  <Text style={[styles.segmentText, gender === 'female' && styles.activeSegmentText]}>Female</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Weight (lbs):</Text>
              <TextInput
                style={styles.input}
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>

        {/* Add Drink */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add a Drink</Text>
          <View style={styles.drinkButtons}>
            {Object.entries(drinkDefaults).map(([type, config]) => (
              <TouchableOpacity
                key={type}
                style={styles.drinkButton}
                onPress={() => addDrink(type)}
              >
                <Text style={styles.drinkEmoji}>{config.emoji}</Text>
                <Text style={styles.drinkButtonText}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                <Text style={styles.drinkDetails}>{config.volume}oz, {config.abv}%</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Current BAC */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current BAC</Text>
          <View style={styles.bacDisplay}>
            <Text style={styles.bacValue}>{currentBAC.toFixed(3)}</Text>
            <Text style={[styles.bacStatus, { color: status.color }]}>{status.text}</Text>
          </View>
          
          <View style={styles.prediction}>
            <Text style={styles.predictionLabel}>Time to 0.08 limit:</Text>
            <Text style={styles.predictionTime}>
              {timeToLimit === 0 ? 'Below Limit' : `${Math.floor(timeToLimit / 60)}h ${timeToLimit % 60}m`}
            </Text>
          </View>
        </View>

        {/* Ride Sharing */}
        <View style={styles.rideSection}>
          <Text style={styles.rideSectionTitle}>🚗 Get a Safe Ride</Text>
          <View style={styles.rideButtons}>
            <TouchableOpacity style={styles.uberButton} onPress={() => openRideApp('uber')}>
              <Text style={styles.rideButtonText}>📱 Uber</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.lyftButton} onPress={() => openRideApp('lyft')}>
              <Text style={styles.rideButtonText}>🚖 Lyft</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.rideMessage}>Don't risk it. Get home safely.</Text>
        </View>

        {/* Drink Log */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Drink Log</Text>
          {drinks.length === 0 ? (
            <Text style={styles.noDrinks}>No drinks logged yet</Text>
          ) : (
            drinks.map(drink => (
              <View key={drink.id} style={styles.drinkItem}>
                <View style={styles.drinkInfo}>
                  <Text style={styles.drinkType}>{drink.emoji} {drink.type.charAt(0).toUpperCase() + drink.type.slice(1)}</Text>
                  <Text style={styles.drinkDetailsText}>{drink.volume}oz, {drink.abv}% ABV</Text>
                  <Text style={styles.drinkTime}>{drink.time.toLocaleTimeString()}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => removeDrink(drink.id)}
                >
                  <Text style={styles.deleteButtonText}>×</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Chart */}
        {chartData && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>BAC Over Time</Text>
            <LineChart
              data={chartData}
              width={screenWidth - 40}
              height={200}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 3,
                color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 10
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#667eea'
                }
              }}
              bezier
              style={styles.chart}
            />
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  scrollContainer: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  disclaimer: {
    fontSize: 14,
    color: '#ffeb3b',
    textAlign: 'center',
    fontWeight: '600',
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 8,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5a67d8',
    marginBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputGroup: {
    flex: 1,
    marginHorizontal: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4a5568',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  segment: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  activeSegment: {
    backgroundColor: '#667eea',
  },
  segmentText: {
    fontSize: 16,
    color: '#4a5568',
  },
  activeSegmentText: {
    color: 'white',
    fontWeight: 'bold',
  },
  drinkButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  drinkButton: {
    flex: 1,
    backgroundColor: '#667eea',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  drinkEmoji: {
    fontSize: 30,
    marginBottom: 5,
  },
  drinkButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  drinkDetails: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  bacDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bacValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  bacStatus: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 10,
  },
  prediction: {
    backgroundColor: '#f7fafc',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  predictionLabel: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 5,
  },
  predictionTime: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  rideSection: {
    backgroundColor: '#ff6b6b',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  rideSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
  },
  rideButtons: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 15,
  },
  uberButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  lyftButton: {
    backgroundColor: '#ff00bf',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  rideButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rideMessage: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
  },
  drinkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f7fafc',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  drinkInfo: {
    flex: 1,
  },
  drinkType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 5,
  },
  drinkDetailsText: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 2,
  },
  drinkTime: {
    fontSize: 12,
    color: '#a0aec0',
  },
  deleteButton: {
    backgroundColor: '#f56565',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  noDrinks: {
    textAlign: 'center',
    color: '#a0aec0',
    fontStyle: 'italic',
    padding: 40,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 10,
  },
});
