// when the continue button is pressed by the user this function begins to run
document.getElementById('paymentForm').addEventListener('submit', function (e) {
  e.preventDefault(); // this stops the page from reloading and not showing the success page (default form)

  //gets the values from the input fields
  const cardNumber = document.getElementById('cardNumber').value.trim();
  const expMonth = parseInt(document.getElementById('expMonth').value); //this converts the month to a number
  const expYear = parseInt(document.getElementById('expYear').value);
  const cvv = document.getElementById('cvv').value.trim(); //trim removes extra spaces in the values and parseInt converts string from dopdown into actual numbers

// this shows message to user either success or error
  const messageEl = document.getElementById('message'); //messsage gets shown
   messageEl.textContent = ''; //will clear earlier message before validating so messages dont continue stacking

  // validation (card number) 16 digits, start with 51-55
  const cardRegex = /^5[1-5][0-9]{14}$/; //starts with 51 to 55 and adds 14 more digits after
  if (!cardRegex.test(cardNumber)) {
    return (messageEl.textContent = 'Card must start with 51–55 and be 16 digits.');
  } //if this pattern doesnt match then error message will show

  //validation (expiry date)
  const today = new Date(); //confirms the date today
  const thisYear = today.getFullYear(); //the year it is currently
  const thisMonth = today.getMonth() + 1; //the month it is +1 because by default JS starts at 0

  //this code checks if the card is valid or expired
   if (
    isNaN(expMonth) || isNaN(expYear) || //checks if the user has not inputted anything for the month or year, if nothing is selected the code will stop '||'
    expYear < thisYear || //this line checks if the card is expired or valid
    (expYear === thisYear && expMonth < thisMonth) //checks if the card expires this year but in a month that had passed
  ) {
    return messageEl.textContent = 'Card is expired.';
  }

// validation (cvv) - 3/4 digits only, numbers only 0-9
  const cvvRegex = /^[0-9]{3,4}$/;
  if (!cvvRegex.test(cvv)) {
    return messageEl.textContent = 'CVV Must be 3 or 4 digits.'; 
  }


  // this is JSON data being sent to server, has card details all in the required format
  const cardDetails = {
    master_card: Number(cardNumber), //converts the string thats inputted by the user into actual numbers
    exp_year: expYear,
    exp_month: expMonth,
    cvv_code: cvv
  };


//sends data to server with fetch API 
  fetch('https://mudfoot.doc.stu.mmu.ac.uk/node/api/creditcard', {
    method: 'POST', //method so submit data 'POST'
    headers: { 
        'Content-Type': 'application/json' }, //data being sent as JSON to the server
    body: JSON.stringify(cardDetails) //converts the JS object into JSON string which is shown in text
  })

  //this section deals with the servers respones wether its a success or fail
    .then(response => {
      if (!response.ok) {
        throw new Error('Server rejected request.'); //triggers .catch() if the response is not good
        }
      return response.json(); //if response is good then it will be converted into a JS object
    })

    //this code is what happens if the payment works, if server computes success then successful message is shown
    .then(data => {
        if (data.message) {
        sessionStorage.setItem('lastFourDigits', cardNumber.slice(-4));//saves only the last 4 digits from sessionStorage in the browsers memory

        //this part redirects the user to the success.html page if payment is successful
        window.location.href = 'success.html'; //this redirects the user to the success page
      } else {
        messageEl.textContent = 'Something went wrong.'; //if no message is received, then page will show an error
      }
    })

    //if the payment fails this section will be executed
    .catch(error => { //.catch runs when theres a problem in the server
      messageEl.textContent = 'Payment failed. Try again.'; //if wrong data is sent, error message will show
      console.error(error); //shows error in browser
    });
});
