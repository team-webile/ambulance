import React, {useState} from 'react';
import {ArrowDown, Calendar, Clock, Minus, Plus} from '~/assets/svgs';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {
  Box,
  HStack,
  Text,
  Input,
  Button,
  Pressable,
  ScrollView,
  Loader,
} from '~/components/core';
import {colors, styles} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import isIOS, {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import DateTimePicker from '@react-native-community/datetimepicker';
import Toast from 'react-native-toast-message';
import SimpleModal from '~/components/modal/SimpleModal';
import numberDatas from '~/utils/constants/numberDatas';
import {useGetMethod} from '~/services/api-hooks/useGetMethod';
import endpoints from '~/utils/enums/endpoints';
import {useForm} from 'react-hook-form';
import {FlatList, KeyboardAvoidingView, TouchableOpacity} from 'react-native';
import moment from 'moment';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';
import {usePostMethod} from '~/services/api-hooks/usePostMethod';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {CHECKOUT_SUMMERY} from '~/utils/enums/routeName';
import z from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
const AmbulanceBooking = ({navigation}) => {
  const [date, setDate] = useState(new Date(1598051730000));
  const {user} = useAuthStore();
  const [view, setView] = useState({
    startDate: false,
    endDate: false,
    startTime: false,
    endTime: false,
    dropDown: false,
    category: false,
  });

  const methods = useForm({
    defaultValues: {
      ambulance_count: null,
      ride_type: 'personal',
      start_date: null,
      start_time: null,
      end_date: null,
      end_time: null,
      start_address: null,
      start_latitude: null,
      start_longitude: null,
      event_name: null,
      event_id: null,
    },
    resolver: zodResolver(activeTab === 0 ? pschema : eschema),
  });
  const {data: categoryDate, isPending} = useGetMethod({
    endpoint: endpoints.categories,
    key: endpoints.categories,
  });

  const {mutate, isPending: mutatePending} = usePostMethod({
    endpoint: endpoints.saveBooking,
    config: {
      onSuccess: d => {
        if (d?.data) {
          const payload = {
            order: d?.data?.ambulance_count,
            serviceAmount: d?.data?.total_amount,
            processingFee: d?.data?.processing_fee,
            amount: d?.data?.total_amount_plus_processing_fee,
            booking_id: d?.data?.id,
          };
          navigation.navigate(CHECKOUT_SUMMERY, {payload});
        } else if (!d.success) {
          Toast.show({
            type: 'error',
            text1: 'Error!',
            text2: d.message,
          });
        }
      },
      onError: e => {},
    },
  });

  const onChangeTime = (event, selectedDate) => {
    !isIOS && handleOk();
    const time =
      selectedDate.getHours() + ':' + selectedDate.getMinutes() + ':' + '00';

    methods.setValue(view.startTime ? 'start_time' : 'end_time', time, {
      shouldValidate: true,
    });
    // ;
  };
  const onChangeDate = (event, selectedDate) => {
    !isIOS && handleOk();
    const currentDate = selectedDate;

    setDate(currentDate);
    methods.setValue(
      view.startDate ? 'start_date' : 'end_date',
      moment(currentDate.toISOString()).format('YYYY-MM-DD'),
      {shouldValidate: true},
    );
  };

  const [activeTab, setActiveTab] = useState(0);

  const handlePress = () => {
    setActiveTab(prev => (prev === 0 ? 1 : 0));

    methods.setValue('ride_type', activeTab === 1 ? 'personal' : 'event');
    methods.clearErrors();
  };

  const handleCancelTimer = () => {
    setView(prev => ({
      dropDown: false,
      startDate: false,
      endDate: false,
      startTime: false,
      endTime: false,
      category: false,
    }));
    methods.setValue(view.ride_type ? 'start_time' : 'end_time', null, {
      shouldValidate: true,
    });
  };

  const handleCancelDate = () => {
    setView(prev => ({
      dropDown: false,
      startDate: false,
      endDate: false,
      startTime: false,
      endTime: false,
      category: false,
    }));
    methods.setValue(view.startDate ? 'start_date' : 'end_date', null, {
      shouldValidate: true,
    });
  };
  const handleOk = () => {
    setView(prev => ({
      dropDown: false,
      startDate: false,
      endDate: false,
      startTime: false,
      endTime: false,
      category: false,
    }));
  };
  const onSubmit = d => {
    if (d.ride_type === 'personal') {
      delete d.event_id;
      delete d.event_name;
    }

    mutate({rider_id: user?.id, ...d});
    // mutate({rider_id: user?.id + Math.random() * 2, ...d});
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={isIOS ? 'padding' : 'height'}>
      <ScreenWrapper title="Ambulance Booking">
        {isPending ? (
          <Loader />
        ) : (
          <>
            <TabSection activeTab={activeTab} onPress={handlePress} />
            <FlatList
              data={[]}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <>
                  <InputSection
                    activeTab={activeTab}
                    view={view}
                    setView={setView}
                    categoriesData={categoryDate?.data}
                    {...methods}
                  />
                  <Box
                    marginTop={moderateScale(20)}
                    flex={1}
                    justifyContent="flex-end"
                    marginBottom={moderateScale(25)}>
                    <Button
                      text="Make Booking"
                      onPress={methods.handleSubmit(onSubmit)}
                      isLoading={mutatePending}
                    />
                  </Box>
                  <Box height={200} />
                </>
              }
            />

            {isIOS ? (
              <>
                <SimpleModal
                  isModalVisible={view.startTime || view.endTime}
                  handleCancel={handleCancelTimer}
                  handleOk={handleOk}>
                  <DateTimePicker
                    testID="dateTimePicker"
                    value={date}
                    display="spinner"
                    mode={'time'}
                    is24Hour={true}
                    onChange={onChangeTime}
                    themeVariant="light"
                    neutralButton={{label: 'Clear', textColor: 'grey'}}
                  />
                </SimpleModal>
                <SimpleModal
                  isModalVisible={view.startDate || view.endDate}
                  handleCancel={handleCancelDate}
                  handleOk={handleOk}>
                  <DateTimePicker
                    testID="dateTimePicker"
                    value={date}
                    themeVariant="light"
                    accentColor={colors.primary}
                    display="inline"
                    dayOfWeekFormat={'{dayofweek.abbreviated(2)}'}
                    mode={'date'}
                    is24Hour={true}
                    onChange={onChangeDate}
                  />
                </SimpleModal>
              </>
            ) : (
              <>
                {(view.startTime || view.endTime) && (
                  <DateTimePicker
                    value={date}
                    display="clock"
                    mode={'time'}
                    is24Hour={true}
                    onChange={onChangeTime}
                    positiveButton={() => console.log('press')}
                    themeVariant="light"
                    neutralButton={{label: 'Clear', textColor: 'grey'}}
                  />
                )}
                {(view.startDate || view.endDate) && (
                  <DateTimePicker
                    value={date}
                    themeVariant="dark"
                    accentColor={colors.primary}
                    display="inline"
                    dayOfWeekFormat={'{dayofweek.abbreviated(2)}'}
                    mode={'date'}
                    is24Hour={true}
                    onChange={onChangeDate}
                  />
                )}
              </>
            )}
          </>
        )}
      </ScreenWrapper>
    </KeyboardAvoidingView>
  );
};

export default AmbulanceBooking;

const TabSection = ({activeTab, onPress}) => {
  return (
    <HStack justifyContent="space-between" flexWrap="wrap">
      <Pressable
        onPress={onPress}
        paddingBottom={moderateScale(10)}
        borderBottomWidth={2}
        borderBottomColor={
          activeTab === 0 ? colors.primary : colors.backgroundColor
        }
        flex={1}
        justifyContent="center"
        alignItems="center">
        <Text
          type="B14"
          color={activeTab === 0 ? colors.primary : colors.black}>
          Personal
        </Text>
      </Pressable>
      <Pressable
        onPress={onPress}
        flex={1}
        justifyContent="center"
        alignItems="center"
        paddingBottom={moderateScale(10)}
        borderBottomWidth={2}
        borderBottomColor={
          activeTab === 1 ? colors.primary : colors.backgroundColor
        }>
        <Text
          type="B14"
          color={activeTab === 1 ? colors.primary : colors.black}>
          Event
        </Text>
      </Pressable>
    </HStack>
  );
};

const InputSection = ({
  activeTab,
  view,
  setView,
  categoriesData,
  ...formMethods
}) => {
  const {
    setValue,
    watch,
    formState: {errors},
  } = formMethods;
  const {
    ambulance_count,
    // ride_type,
    start_date,
    start_time,
    end_date,
    end_time,
    event_id,
    // start_address,
    // start_latitude,
    // start_longitude,
    event_name,
  } = watch();
  const category = categoriesData?.find(item => item?.id === event_id)?.title;

  return (
    <Box
      zIndex={-1}
      marginTop={moderateScale(20)}
      borderRadius={10}
      backgroundColor={colors.white}
      paddingVertical={moderateScale(20)}
      paddingHorizontal={moderateScale(12)}
      style={commonStyle.shadow}
      gap={moderateScale(20)}>
      {!ambulance_count ? (
        <Box zIndex={9999} position="relative">
          <ButtonInput
            onPress={() =>
              setView(prev => ({
                ...prev,
                category: false,
                dropDown: !prev.dropDown,
              }))
            }
            title="How many Ambulances?"
            icon={<ArrowDown />}
            error={errors.ambulance_count}
          />
          {view.dropDown && (
            <DropDown
              data={numberDatas}
              onPress={item => {
                setView(prev => ({...prev, category: false, dropDown: false}));
                setValue('ambulance_count', item.value, {shouldValidate: true});
              }}
            />
          )}
        </Box>
      ) : (
        <NumberInput
          value={ambulance_count < 10 ? '0' + ambulance_count : ambulance_count}
          handleMinus={() => {
            if (ambulance_count === 0) return;
            setValue('ambulance_count', ambulance_count - 1, {
              shouldValidate: true,
            });
          }}
          handlePlus={() => {
            if (ambulance_count === 0 || ambulance_count === 10) return;
            setValue('ambulance_count', ambulance_count + 1, {
              shouldValidate: true,
            });
          }}
        />
      )}
      {activeTab === 1 && (
        <>
          {/* <Input placeholder="Concert" /> */}
          <Box zIndex={999} position="relative">
            <ButtonInput
              onPress={item =>
                setView(prev => ({
                  ...prev,
                  dropDown: false,
                  category: !prev.category,
                }))
              }
              title={category ? category : 'Event Category'}
              bold={!!category}
              icon={<ArrowDown />}
              error={errors.event_id}
            />
            {view.category && (
              <DropDown
                data={categoriesData}
                onPress={item => {
                  setView(prev => ({
                    ...prev,
                    dropDown: false,
                    category: false,
                  }));
                  setValue('event_id', item.id, {shouldValidate: true});
                }}
              />
            )}
          </Box>
        </>
      )}
      <ButtonInput
        onPress={() => {
          setView(prev => ({...prev, startDate: !prev.startDate}));
        }}
        title={start_date ? start_date : 'Start Date'}
        bold={!!start_date}
        icon={<Calendar />}
        error={errors.start_date}
      />
      <ButtonInput
        onPress={() => {
          setView(prev => ({...prev, startTime: !prev.startTime}));
        }}
        title={start_time ? start_time : 'Start Time'}
        icon={<Clock />}
        bold={!!start_time}
        error={errors.start_time}
      />
      <ButtonInput
        onPress={() => setView(prev => ({...prev, endDate: !prev.endDate}))}
        title={end_date ? end_date : 'End Date'}
        icon={<Calendar />}
        bold={!!end_date}
        error={errors.end_date}
      />
      <ButtonInput
        onPress={() => setView(prev => ({...prev, endTime: !prev.endTime}))}
        title={end_time ? end_time : 'End Time'}
        icon={<Clock />}
        bold={!!end_time}
        error={errors.end_time}
      />
      {activeTab === 1 && (
        <Input
          noLabel
          placeholder="Event Name"
          value={event_name}
          onChangeText={text =>
            setValue('event_name', text, {shouldValidate: true})
          }
          error={errors.event_name}
        />
      )}

      <GooglePlacesAutocomplete
        placeholder="Address"
        keyboardShouldPersistTaps={'always'}
        onPress={(data, details = null) => {
          const {lat, lng} = details?.location || details?.geometry?.location;

          setValue(
            'start_address',
            data?.description || details.formatted_address,
            {shouldValidate: true},
          );
          setValue('start_latitude', lat);
          setValue('start_longitude', lng);
        }}
        textInputProps={{
          placeholderTextColor: colors.darkGray,
        }}
        debounce={300}
        enablePoweredByContainer={false}
        fetchDetails
        query={{
          key: 'AIzaSyD6vyytjxRdeJJLtWXfJ9AFUt6sOQV8Zgw',
          language: 'en',
        }}
        styles={{
          textInputContainer: {
            paddingHorizontal: moderateScale(6),
            height: moderateScale(56),
            position: 'relative',
            gap: moderateScale(8),
            borderRadius: 8,
            borderColor: errors.start_address ? colors.red : colors.border,
            borderWidth: errors.start_address ? 2 : 1,
            backgroundColor: colors.white,
          },
          textInput: {
            flex: 1,
            height: '100%',
            fontSize: moderateScale(14),
            fontFamily: 'Poppins',
            color: colors.black,
          },
        }}
      />
    </Box>
  );
};

const ButtonInput = ({onPress, title, icon, bold, error}) => {
  return (
    <Pressable onPress={onPress}>
      <HStack
        justifyContent="space-between"
        borderWidth={error ? 2 : 1}
        borderColor={error ? colors.red : colors.border}
        borderRadius={8}
        paddingHorizontal={moderateScale(14)}
        paddingVertical={moderateScale(16)}>
        <Text
          type={bold ? 'R14' : 'R14'}
          color={bold ? colors.black : colors.placeholder}>
          {title}
        </Text>
        {icon}
      </HStack>
    </Pressable>
  );
};

const DropDown = ({data, onPress}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter data based on search query
  const filteredData = data.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSearchChange = query => {
    setSearchQuery(query);
  };

  return (
    <Box
      zIndex={9999}
      top={60}
      left={0}
      right={0}
      position="absolute"
      borderRadius={10}
      height={moderateScale(300)}
      paddingVertical={moderateScale(12)}
      paddingHorizontal={moderateScale(8)}
      backgroundColor={colors.white}
      style={commonStyle.darkShadow}>
      <Input
        height={48}
        placeholder="Search..."
        value={searchQuery}
        onChangeText={handleSearchChange}
        noLabel
      />
      <ScrollView marginTop={moderateScale(8)} nestedScrollEnabled={true}>
        {filteredData?.map((item, index) => (
          <Pressable
            onPress={() => onPress(item)}
            paddingHorizontal={moderateScale(16)}
            paddingVertical={moderateScale(6)}
            key={index}>
            <Text color={colors.black} type="S14">
              {item.title}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </Box>
  );
};

const NumberInput = ({value, handleMinus, handlePlus}) => {
  return (
    <HStack justifyContent="space-between">
      <Text type="R14" color={colors.placeholder}>
        How many Ambulances?
      </Text>
      <HStack
        borderRadius={8}
        paddingVertical={moderateScale(4)}
        paddingHorizontal={moderateScale(10)}
        gap={4}
        backgroundColor={colors.green}>
        <TouchableOpacity hitSlop={5} onPress={handleMinus}>
          <Minus />
        </TouchableOpacity>
        <Text type="B18" color={colors.white}>
          {value}
        </Text>
        <TouchableOpacity hitSlop={5} onPress={handlePlus}>
          <Plus />
        </TouchableOpacity>
      </HStack>
    </HStack>
  );
};
//  ambulance_count: null,
//       ride_type: 'personal',
//       start_date: null,
//       start_time: null,
//       end_date: null,
//       end_time: null,
//       start_address: null,
//       start_latitude: null,
//       start_longitude: null,
//       event_name: null,
//       event_id: null,
const pschema = z.object({
  ambulance_count: z.number().positive(),
  start_latitude: z.number().nullable(),
  start_longitude: z.number().nullable(),
  start_date: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  start_time: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  end_date: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  end_time: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  start_address: z.string({
    required_error: 'Last Name is required',
    invalid_type_error: 'Name must be a string',
  }),
});
const eschema = z.object({
  ambulance_count: z.number().positive(),
  start_latitude: z.number().nullable(),
  start_longitude: z.number().nullable(),
  event_id: z.number(),
  event_name: z.string({
    required_error: 'Event Name is required',
    invalid_type_error: 'Event name must be a string',
  }),
  start_date: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  start_time: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  end_date: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  end_time: z.string({
    required_error: 'State Date is required',
    // invalid_type_error: 'State Date must be a string',
  }),
  start_address: z.string({
    required_error: 'Last Name is required',
    invalid_type_error: 'Name must be a string',
  }),
});
