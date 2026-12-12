import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import Feather from '@expo/vector-icons/Feather';

/** The Feather icons used in the app. Listing them keeps names type-checked. */
export type IconName =
  | 'alert-circle'
  | 'arrow-left'
  | 'book-open'
  | 'check'
  | 'chevron-right'
  | 'cloud-off'
  | 'eye'
  | 'eye-off'
  | 'heart'
  | 'home'
  | 'lock'
  | 'log-out'
  | 'map-pin'
  | 'moon'
  | 'refresh-cw'
  | 'search'
  | 'tag'
  | 'trash-2'
  | 'user'
  | 'x'
  | 'youtube';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<TextStyle>;
}

export const Icon = ({ name, size = 22, color, style }: IconProps) => (
  <Feather name={name} size={size} color={color} style={style} />
);
