// Your Todo List App implementation will go here!

// Vars
const addTodoButton = document.querySelector('.add-btn');
const todoInput = document.querySelector('#todo-input');
const toDoListElement = document.querySelector('#todo-list'); // Container of the whole set of records
const clearCompletedBtn = document.querySelector('.clear-btn');

const filterBtn = document.querySelectorAll('.filter-btn');
const filterValue = document.querySelector('.filter-btn.active');

displayInitialItems(filterValue.innerHTML);

const toDoItem = document.querySelector('.todo-item');

// Event Listeners

addTodoButton.addEventListener('click', function(event){
  
    // Add a new todo item
    event.preventDefault(); // Prevent page refreshing
    const id = crypto.randomUUID();
    createItem(todoInput.value, true, true, id) // Input box value, active, create localstorage

    // Reset input box
    todoInput.value = '';
});

clearCompletedBtn.addEventListener('click', function(event){
    // Loop through all local storage

    let storedItems = JSON.parse(localStorage.getItem('items'));
    storedItems = Array.from(storedItems);

    const filterValue = document.querySelector('.filter-btn.active');

    let allRecords;
    let completedKey = 0;

    if (filterValue.innerHTML == 'Completed'){
        allRecords = document.querySelectorAll('.todo-item.completed')
        console.log(allRecords);
    } else{
        allRecords = document.querySelectorAll('.todo-item');
    }

    for (const key in storedItems) {
        if(storedItems[key]['active'] == false){
            if (filterValue.innerHTML == 'Completed'){
                console.log(storedItems[key]['id'] + ' + ' + allRecords[completedKey] + ' Key: ' + completedKey)
                deleteItem(storedItems[key]['id'], allRecords[completedKey]);
                completedKey++;
            } else {
                console.log(filterValue.innerHTML)
                deleteItem(storedItems[key]['id'], allRecords[key]);
            }
        }      
    }
});

filterBtn.forEach(button => {
    button.addEventListener('click', function(event){

        filterBtn.forEach(button => {
            button.className = 'filter-btn';
        })
        event.target.className = 'filter-btn active'

        // Need to remove all existing items
        clearRecords(toDoListElement)
        displayInitialItems(event.target.innerHTML);
        updateCount()
    })
})

function displayInitialItems(filter){

    const storedItems = JSON.parse(localStorage.getItem('items'));

    for (const key in storedItems) {
        if (filter == 'All'){
            createItem(storedItems[key]['name'], storedItems[key]['active'], false, storedItems[key]['id'])
        } else if (filter == 'Active' && storedItems[key]['active'] == true){
            createItem(storedItems[key]['name'], storedItems[key]['active'], false, storedItems[key]['id'])
        } else if (filter == 'Completed' && storedItems[key]['active'] == false){
            createItem(storedItems[key]['name'], storedItems[key]['active'], false, storedItems[key]['id'])
        }
    }

};

function createItem(name, active, createLocalStorage, id){

        if(name.trim() != ''){ // If name - whitespace isn't nothing

            // Create LocalStorage if required
            if (createLocalStorage == true){
                let items = JSON.parse(localStorage.getItem("items")) || []; // Get local storage, or an empty array
                arrayItem = {'id': id, 'name': name, 'active': active}; // Set current array item
                items.push(arrayItem);
                localStorage.setItem("items", JSON.stringify(items));
            }

            // console.log(JSON.parse(localStorage.getItem('items')))

            // Create list item

            const divElement = document.createElement("li")
       
            // Create Checkbox

            const checkBoxElement = document.createElement("input")
            checkBoxElement.type = 'checkbox';
            checkBoxElement.classList = 'todo-checkbox';
            divElement.appendChild(checkBoxElement);

            if (active == true){
                divElement.className = "todo-item";
            } else if (active == false){
                // console.log('here');
                divElement.className = "todo-item completed";
                checkBoxElement.checked = true;
            } 

            checkBoxElement.addEventListener('click', function(event){
                // console.log('Clicked checkbox of ID ' + id);
                toggleActive(id, checkBoxElement); //Create Function to update localstorage
            })

            // Add text

            const paragraphElement = document.createElement("p")
            paragraphElement.innerHTML = name;
            divElement.appendChild(paragraphElement);

            // Add container for action

            const actionsContainerElements = document.createElement("div")
            actionsContainerElements.className = 'todo-actions';
            divElement.appendChild(actionsContainerElements);

            // Add Actions
            const editButtonElement = document.createElement("button")
            editButtonElement.className = 'edit-btn';
            editButtonElement.innerHTML = 'Edit';
            actionsContainerElements.appendChild(editButtonElement);

            editButtonElement.addEventListener('click', function(event){
                // console.log('here');

                // Remove text
                // Remove Actions
                paragraphElement.style.display = 'none';
                actionsContainerElements.style.display = 'none';

                // Add input box

                const editInputBoxElement = document.createElement("input");
                editInputBoxElement.id = 'todo-input';
                editInputBoxElement.value = paragraphElement.innerHTML;
                divElement.appendChild(editInputBoxElement);

                editInputBoxElement.addEventListener('keydown', function(event){
                    if (event.key === 'Enter') {

                        // Save to localstorage + update innerHTML
                        updateItem(id, editInputBoxElement.value , true, paragraphElement);
                        
                        // Unhide items + remove input
                        
                        editInputBoxElement.remove()
                        paragraphElement.style.display = 'block';
                        actionsContainerElements.style.display = 'flex';
                    }
                })
            })

            const deleteButtonElement = document.createElement("button")
            deleteButtonElement.className = 'delete-btn';
            deleteButtonElement.innerHTML = 'Delete';
            actionsContainerElements.appendChild(deleteButtonElement);

            deleteButtonElement.addEventListener('click', function(event){
                deleteItem(id, deleteButtonElement.parentElement.parentElement);
            })

            // Append all

            const currentFilterValue = document.querySelector('.filter-btn.active');

            // console.log(currentFilterValue);

            if(currentFilterValue.innerHTML != 'Completed'){
                toDoListElement.appendChild(divElement);
            } else if (currentFilterValue.innerHTML == 'Completed' && active == false){
                toDoListElement.appendChild(divElement);
            }

            //Update count
            updateCount()
        }
}


function toggleActive(id, checkBoxElement){

    // Get current stored items
    const storedItems = JSON.parse(localStorage.getItem('items'));

    // Find the item we're looking for based on id
    const itemIndex = storedItems.findIndex(item => item.id === id);

    if(storedItems[itemIndex].active === false){
        storedItems[itemIndex].active = true;
        checkBoxElement.parentElement.className = 'todo-item' 
    } else{
        storedItems[itemIndex].active = false;
        checkBoxElement.parentElement.className = 'todo-item completed'
    }

    // Update localstorage
    localStorage.setItem('items', JSON.stringify(storedItems));

    const currentFilterValue = document.querySelector('.filter-btn.active');

    clearRecords(toDoListElement)
    // console.log(currentFilterValue.innerHTML);
    displayInitialItems(currentFilterValue.innerHTML);
}

function deleteItem(id, element){

    console.log('ID: ' + id + ' Element: ' + element);

    // Get current stored items
    const storedItems = JSON.parse(localStorage.getItem('items'));
    // Find the item we're looking for based on id
    const itemIndex = storedItems.findIndex(item => item.id === id);

    // Delete from local storage

    // console.log(storedItems[itemIndex]);


    storedItems.splice(itemIndex, 1); // Remove from array

    // console.log(storedItems);


    localStorage.setItem('items', JSON.stringify(storedItems));

    // Remove element from DOM

    element.remove();


}

function updateItem(id, name, active, paragraphElement){

    const storedItems = JSON.parse(localStorage.getItem('items'));
    // Find the item we're looking for based on id
    const itemIndex = storedItems.findIndex(item => item.id === id);

    storedItems[itemIndex].active = active;
    storedItems[itemIndex].name = name;

    localStorage.setItem('items', JSON.stringify(storedItems));

    paragraphElement.innerHTML = name;
}

function clearRecords(toDoListElement){

    // console.log(toDoListElement);
    const allRecords = toDoListElement.querySelectorAll('li');

    for (record of allRecords){
        record.remove();
    }

    // Removce all child elements from DOM
    // toDoListElement.children.remove();

}

function updateCount(){
        const count = document.querySelector('#todo-count');
        // console.log(count);          
        // loop through all elements

        let fullCount = toDoListElement.getElementsByClassName('todo-item').length;
        // console.log(fullCount)

        count.innerHTML = fullCount + " items remaining"
}