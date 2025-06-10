import { CodeVerifier, TVPairing } from '../../component/TVParing'

const ManageDevices = () => {
  return (
    <div 
      className='d-flex justify-content-center' 
      style={{
        height: '100%', 
        width: '100%'
      }}
    >
        <div 
          className=''
          style={{
            height: '50%', 
            width: '100%', 
            padding: '5px', 
            boxSizing: 'border-box'
          }}
        >
          <div
            className='d-flex justify-content-center align-items-center'
            style={{
              height: '100%',
              width: '30%',
              padding: '10px',
              boxSizing: 'border-box',
            }}
          >
            <CodeVerifier />
          </div>
        </div>
        {/* <TVPairing /> */}
    </div>
  )
}

export default ManageDevices