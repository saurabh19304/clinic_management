import { Button } from "antd"
import { ArrowLeftOutlined } from "@ant-design/icons"

const BackButton = ({ onClick, label = "Back", className = "", type = "primary", size = "middle", ...rest }) => (
  <Button
    type={type}
    size={size}
    onClick={onClick}
    className={className}
    {...rest}
  >
    <ArrowLeftOutlined />
    <span style={{ marginLeft: 6 }}>{label}</span>
  </Button>
)

export default BackButton
