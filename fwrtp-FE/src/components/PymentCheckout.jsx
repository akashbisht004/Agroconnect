import { load } from "@cashfreepayments/cashfree-js";
import { api } from "../lib/api";

function Checkout({ orderId, handleAfterPayment }) {


  console.log("inside checkout ---id :" + orderId);
  
  let cashfree;
  var initializeSDK = async function () {
    cashfree = await load({
      mode: "sandbox",
    });
  };
  initializeSDK();

  const doPayment = async (sessionId, id) => {
    let checkoutOptions = {
      paymentSessionId: sessionId,
      redirectTarget: "_modal",
    };

    cashfree.checkout(checkoutOptions).then((result) => {
      console.log(result);
      if (result.error) {
        // This will be true whenever the user clicks on the close icon inside the modal or any error happens during the payment
        console.log(
          "User has closed the popup or there is some payment error, Check for Payment Status"
        );
        console.log(result.error);
      }
      if (result.redirect) {
        // This will be true when the payment redirection page can't be opened in the same window
        // This is an exceptional case only when the page is opened inside an inAppBrowser
        // In this case the customer will be redirected to the return URL once payment is completed
        console.log("Payment will be redirected");
      }
      if (result.paymentDetails) {
        checkStatus(id);

        // This will be called whenever the payment is completed irrespective of transaction status
        console.log("Payment has been completed, Check for Payment Status");
        console.log(result.paymentDetails.paymentMessage);
      }
    });
  };

  const checkStatus = async (id) => {
    const response = await api.get(`/retailer/getOrderStatus/${id}`);
    if (response.data.success) {
      if (response.data.data == "PAID") {
        console.log("order paid ");
        handleAfterPayment();
      } else{
        alert("Payment failed! Please try again later.");
      }
    }
  };

  const generateOrder = async (id) => {
    const response = await api.get(`/retailer/createOrder/${id}`);
    if (response.data.success) {
      console.log(response);
      doPayment(response.data.data.paymentSessionId, id);
    } else {
      alert("Coundn't proceed at the moment! Please try again later.")
      console.log("try again later");
    }
  };

  return (
    <div>
      <button
        type="submit"
        className="w-full flex cursor-pointer items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
        onClick={() => generateOrder(orderId)}
      >
        Pay Now
      </button>
    </div>
  );
}
export default Checkout;
