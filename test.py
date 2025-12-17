import random

li=[
  {"val1":10},
  {"val2":20},
  {"val3":300}
]
a=random.choice(li)
print(f"type of a {type(a)} value of a: {a.values} keys of a: {a.keys} a= {a}")


def voteEligibality(age):
  if(age<18):
    print("you are not eligible for vote")
  else:
    print("elig8ibale for vote")
    if(age>=18 and age<=30):
      return age
    else:
      print("you are not eligibale for vote")


def marrageEligibality(age):
  gender=input("you are male or female  or non of this:")
  if age>=21 and gender=="male":
    print(f"{gender} are Eligible for marrage")
  elif age>=18 and gender=="female":
    print(f"{gender} are Eligible for marrage")
  else:
    print("not eligible for marrage")


ourage=float(input("Enter an your age: "))  
newage=voteEligibality(ourage)
marrageEligibality(newage)