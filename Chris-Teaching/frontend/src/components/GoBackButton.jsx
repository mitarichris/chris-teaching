import { useNavigate } from 'react-router-dom'

function GoBackButton() {
  const navigate = useNavigate()

  return (
    <button className="go-back-btn" onClick={() => navigate(-1)} title="Go back">
      ← Back
    </button>
  )
}

export default GoBackButton
