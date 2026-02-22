import React, { useState, useEffect, useRef } from 'react';
import { View, FlatList, Image, Dimensions, ImageSourcePropType } from 'react-native';
import { styles } from '../../theme/stylesheet';

interface ImageItem {
  id: string;
  image: ImageSourcePropType;
}

interface Images {
  images: ImageItem[];
}

const screenWidth = Dimensions.get('window').width;

const OLMSImageSlider: React.FC<Images> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [images.length]);

  useEffect(() => {
    if (flatListRef.current) {
      if (currentIndex < images.length) {
        flatListRef.current.scrollToIndex({
          index: currentIndex,
          animated: true,
        });
      } else {
        flatListRef.current.scrollToIndex({
          index: 0,
          animated: true,
        });
      }
    }
  }, [currentIndex]);

  const renderItem = ({ item }: { item: ImageItem }) => {
    return (
      <View style={{ width: screenWidth }}>
        <Image key={item.id} source={item.image} style={styles.slideImage} />
      </View>
    );
  };

  return (
    <View style={styles.imageSlideContainer}>
      <FlatList
        ref={flatListRef}
        data={images}
        renderItem={renderItem}
        horizontal
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        extraData={currentIndex}
        onMomentumScrollEnd={(event) => {
          const slideIndex = Math.round(
            event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width,
          );
          setCurrentIndex(slideIndex);
        }}
      />
      <View style={styles.indicatorContainer}>
        {images.map((_, index) => (
          <View
            key={index}
            style={[styles.indicator, index === currentIndex ? styles.activeIndicator : null]}
          />
        ))}
      </View>
    </View>
  );
};

export default OLMSImageSlider;
