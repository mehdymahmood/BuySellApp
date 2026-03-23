const React = require('react');
const { Text } = require('react-native');

const Ionicons = ({ name, testID, size, color, style }) =>
  React.createElement(Text, { testID, style }, name);

module.exports = { Ionicons };
