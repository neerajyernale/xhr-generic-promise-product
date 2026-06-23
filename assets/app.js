const cl = console.log;
const form = document.getElementById('productForm');
const titleControl = document.getElementById('title');
const priceControl = document.getElementById('price');
const descriptionControl = document.getElementById('description');
const categoryControl = document.getElementById('category');
const imageControl = document.getElementById('image');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const spinner  = document.getElementById('spinner');
const productContainer =document.getElementById('productContainer');

let productArr = [];

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}


let baseUrl = "https://fakestoreapi.com";
  let postURL = `${baseUrl}/products`;

function makeApiCall(methodName,api_url,body=null){
    spinner.classList.remove('d-none');
    return new Promise((resolve,reject)=>{
    
         let xhr = new XMLHttpRequest();
         xhr.open(methodName,api_url,true);
        
         xhr.setRequestHeader("Content-Type", "application/json");
         xhr.onload = function (){
            if(xhr.status>=200 && xhr.status<=299){
              resolve(JSON.parse(xhr.response));
               
            }else{
                reject(xhr)
            }
         };
         xhr.onerror = function(){
            reject(xhr);
         }
         
         xhr.send(body ? JSON.stringify(body):null);


    })

}
function createCards(arr){
    let result = '';
    arr.forEach(pro=>{
        result+=`
        <div class="col-md-4 mt-4" id="${pro.id}"  >
        <div class='card shadow h-100'>
        <div class="text-center p-3">
        <div class='card-header'>
        <img src="${pro.image}" class="img-fluid" alt="${pro.title}"> 
        </div>
        </div>
        <div class="card-body d-flex flex-column">
        <h1>${pro.title}</h1>
        <div class="mb-2">
        <p class="text-muted small flex-grow-1">${pro.description}</p>
        </div>
        <div class="mb-2">
        <span class="badge badge-info">${pro.category}</span>
        </div>
        <h2 class="text-primary font-weight-bold mb-3">$${pro.price}</h2>
        </div>
        <div class="card-footer bg-light d-flex justify-content-between">
         <button  
               class="btn btn-outline-primary btn-sm"
                onclick="onEdit(this)">
                Edit
                 </button>
         <button
                class="btn btn-outline-danger btn-sm"
                onclick="onremove(this)">
                Delete
                </button>
        
        </div>
        </div>
        </div>
        `
    })
    productContainer.innerHTML=result;
}


function fetchUsers(){
    makeApiCall('GET',postURL)
    .then(data=>{
         productArr = data;
        createCards(productArr);
    })
    .catch(err=>{
        snackbar('something went wrong','error');
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })
}
fetchUsers();

function onCreate(ele){
    ele.preventDefault();
    let newObj = {
        title:titleControl.value,
        price:priceControl.value,
        description:descriptionControl.value,
        category:categoryControl.value,
        image:imageControl.value
    }
    productArr.push(newObj);
    makeApiCall('POST',postURL,newObj)
    .then(res=>{
        cl(res);
        createSingleCard(res);
        form.reset();
        snackbar("Product Added Successfully", "success");
    })
    .catch(err=>{
        cl(err);
         snackbar("Something went wrong", "error");
    })
     .finally(()=>{
        spinner.classList.add('d-none');
    })
}

function createSingleCard(obj){
    let div = document.createElement('div');
    div.id =obj.id;
    div.className='col-md-4 mt-4'
    div.innerHTML=`<div class='card shadow h-100'>
        <div class="text-center p-3">
        <div class='card-header'>
        <img src="${obj.image}" class="img-fluid" alt="${obj.title}"> 
        </div>
        </div>
        <div class="card-body d-flex flex-column">
        <h1>${obj.title}</h1>
        <div class="mb-2">
        <p class="text-muted small flex-grow-1">${obj.description}</p>
        </div>
        <div class="mb-2">
        <span class="badge badge-info">${obj.category}</span>
        </div>
        <h2 class="text-primary font-weight-bold mb-3">$${obj.price}</h2>
        </div>
        <div class="card-footer bg-light d-flex justify-content-between">
         <button  
               class="btn btn-outline-primary btn-sm"
                onclick="onEdit(this)">
                Edit
                 </button>
         <button
                class="btn btn-outline-danger btn-sm"
                onclick="onremove(this)">
                Delete
                </button>
        
        </div>
        </div>`;
        productContainer.prepend(div);
}
form.addEventListener('submit',onCreate);

function onremove(ele){
    let removeId = ele.closest('.col-md-4').id;
    let removeUrl =`${baseUrl}/products/${removeId}`;
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
    makeApiCall('DELETE',removeUrl,null)
    .then(res=>{
        cl(res);
        document.getElementById(removeId).remove();
          Swal.fire({
          title: "Deleted!",
          text: "The product has been deleted.",
          icon: "success"
          });
    })
    .catch(err=>{
        snackbar(err);
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })

  }
});
}

function onEdit(ele){
    let editId = ele.closest('.col-md-4').id;
    localStorage.setItem('editId',editId);
    let editUrl = `${baseUrl}/products/${editId}`;
    makeApiCall('GET',editUrl,null)
    .then(res=>{
        cl(res);
        titleControl.value = res.title;
        priceControl.value = res.price;
        descriptionControl.value = res.description;
        categoryControl.value = res.category;
        imageControl.value = res.image;
        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
         form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    })
    .catch(err=>{
        snackbar(err);
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })
}

function onUpdate(e){
    e.preventDefault();
    let updateId = localStorage.getItem('editId');
    let updateObj= {
        title:titleControl.value,
        price:priceControl.value,
        description:descriptionControl.value,
        category:categoryControl.value,
        image:imageControl.value

    }
    let updateUrl= `${baseUrl}/products/${updateId}`;
    makeApiCall('PATCH',updateUrl,updateObj)
    .then(res=>{
        let div = document.getElementById(updateId);
            div.querySelector(".card-header img").src = res.image;
            div.querySelector(".card-body h1").innerText = res.title;
            div.querySelector(".card-body p").innerText = res.description;
            div.querySelector(".badge-info").innerText = res.category;
            div.querySelector(".card-body h2").innerText = `$${res.price}`;
             addBtn.classList.remove('d-none');
             updateBtn.classList.add('d-none');
              div.scrollIntoView({
              behavior: "smooth",
              block: "center"
              });
             form.reset();
             localStorage.removeItem('editId');


    })
    .catch(err=>{
        snackbar(err);
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })
}
updateBtn.addEventListener('click',onUpdate);