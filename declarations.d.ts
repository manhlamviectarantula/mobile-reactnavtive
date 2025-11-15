// declarations.d.ts
declare module "react-native-snap-carousel" {
  import * as React from "react";
  import {
    FlatListProps,
    StyleProp,
    ViewStyle,
    Animated,
    ScrollViewProps,
  } from "react-native";

  export interface CarouselProps<T> extends FlatListProps<T> {
    data: T[];
    renderItem: ({ item, index }: { item: T; index: number }) => React.ReactNode;
    sliderWidth: number;
    itemWidth: number;
    firstItem?: number;
    inactiveSlideScale?: number;
    inactiveSlideOpacity?: number;
    loop?: boolean;
    autoplay?: boolean;
    autoplayInterval?: number;
    onSnapToItem?: (index: number) => void;
    containerCustomStyle?: StyleProp<ViewStyle>;
    contentContainerCustomStyle?: StyleProp<ViewStyle>;
    scrollInterpolator?: (index: number, carouselProps: CarouselProps<T>) => any;
    slideInterpolatedStyle?: (
      index: number,
      animatedValue: Animated.Value,
      carouselProps: CarouselProps<T>
    ) => any;
    useScrollView?: boolean | ((props: ScrollViewProps) => React.ReactNode);
  }

  export default class Carousel<T> extends React.Component<
    CarouselProps<T>
  > {}
  export class Pagination extends React.Component<any> {}
}
