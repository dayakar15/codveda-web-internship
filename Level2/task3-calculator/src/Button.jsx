// A reusable component: label and onPress arrive as props
export default function Button({ label, onPress }) {
  return <button onClick={() => onPress(label)}>{label}</button>;
}
