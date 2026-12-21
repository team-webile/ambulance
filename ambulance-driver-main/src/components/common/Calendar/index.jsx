import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Modal} from 'react-native';
import {CDropDown, CLeftIcon, CRightIcon} from './assets';

import Animated, {FadeIn, FadeOut} from 'react-native-reanimated';
import {colors} from '~/constants';
import {width} from '~/utils/helpers';

const CustomCalendar = ({visible, onPress, onCancel}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);

  const renderCalendar = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startingDayOfWeek = firstDayOfMonth.getDay();
    const totalDays = lastDayOfMonth.getDate();

    const weeks = [];
    let currentWeek = [];
    // Add day name short keys
    const dayNamesShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    // Add empty placeholders for days before the start of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      currentWeek.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= totalDays; day++) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // Add empty placeholders for days after the end of the month
    if (currentWeek.length > 0) {
      for (let i = currentWeek.length; i < 7; i++) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.datePickerContainer}>
          <View style={{flexDirection: 'row'}}>
            <TouchableOpacity
              onPress={() => setShowYearDropdown(!showYearDropdown)}>
              <Text style={styles.dropdownText}>
                {new Date(year, month, 1).toLocaleDateString('en-US', {
                  month: 'long',
                })}{' '}
                {year}
              </Text>
            </TouchableOpacity>

            <CDropDown />
          </View>
          <TouchableOpacity onPress={navigatePreviousMonth}>
            <CLeftIcon />
          </TouchableOpacity>
          <TouchableOpacity onPress={navigateNextMonth}>
            <CRightIcon />
          </TouchableOpacity>
        </View>
        {/* <Text>{`${year} / ${month + 1}`}</Text> */}

        {!showYearDropdown && !showMonthDropdown && (
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <View style={styles.weekContainer}>
              {dayNamesShort.map((day, index) => (
                <Text key={index} style={styles.dayName}>
                  {day}
                </Text>
              ))}
            </View>

            {weeks.map((week, index) => (
              <View key={index} style={styles.weekContainer}>
                {week.map((day, dayIndex) => (
                  <TouchableOpacity
                    key={dayIndex}
                    onPress={() => {
                      if (day !== null) {
                        setSelectedDate(new Date(year, month, day));
                      }
                    }}
                    style={[
                      styles.dayContainer,
                      // eslint-disable-next-line react-native/no-inline-styles
                      {
                        backgroundColor:
                          day === null
                            ? 'transparent'
                            : day === selectedDate.getDate()
                            ? colors.primary
                            : 'white',
                      },
                    ]}>
                    <Text
                      // eslint-disable-next-line react-native/no-inline-styles
                      style={{
                        color:
                          day === null
                            ? colors.white
                            : day === selectedDate.getDate()
                            ? colors.white
                            : colors.black,
                      }}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
            <View style={styles.footerWrapper}>
              <TouchableOpacity onPress={onCancel}>
                <Text style={styles.footerText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onPress &&
                    onPress({
                      date: selectedDate,
                      day: selectedDate.getDay,
                      month: selectedDate.getMonth(),
                      year: selectedDate.getFullYear(),
                    });
                }}>
                <Text style={styles.footerText}>Ok</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
        {showMonthDropdown && (
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <View style={styles.yearMonthContainer}>
              {Array.from({length: 12}).map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.yearMonth}
                  onPress={() => {
                    setSelectedDate(new Date(year, index, 1));
                    setShowMonthDropdown(false);
                  }}>
                  <Text style={styles.dropdownText}>
                    {new Date(year, index, 1).toLocaleDateString('en-US', {
                      month: 'short',
                    })}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}
        {showYearDropdown && (
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <View style={styles.yearMonthContainer}>
              {Array.from({length: 10}, (_, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.yearMonth]}
                  onPress={() => {
                    setSelectedDate(new Date(year - 5 + index, month, 1));
                    setShowMonthDropdown(!showMonthDropdown);
                    setShowYearDropdown(false);
                  }}>
                  <Text style={styles.dropdownText}>{year - 5 + index}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}
      </View>
    );
  };

  const navigatePreviousMonth = () => {
    setSelectedDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1),
    );
  };

  const navigateNextMonth = () => {
    setSelectedDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1),
    );
  };

  return (
    <Modal animationType="fade" visible={visible}>
      <View style={styles.container}>{renderCalendar()}</View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(21, 41, 75, .5)',
  },
  calendarContainer: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 10,
    width: (width / 10) * 8.5,
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  dayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    // borderWidth: 1,
    // borderColor: 'lightgray',
  },
  yearMonthContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  yearMonth: {
    alignItems: 'center',
    borderRadius: 10,
    justifyContent: 'center',
    width: width / 5,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  datePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dropdownText: {
    paddingHorizontal: 10,
    paddingVertical: 5,

    fontSize: 15,
    color: '#101828',
    fontWeight: '600',
    // marginRight: 4,
  },
  footerText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  footerWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
  },

  // dropdown: {
  //   position: 'absolute',
  //   top: 30,
  //   backgroundColor: 'white',
  //   padding: 10,
  //   borderWidth: 1,
  //   borderColor: 'gray',
  //   borderRadius: 5,
  //   zIndex: 1,
  // },
});

export default CustomCalendar;
