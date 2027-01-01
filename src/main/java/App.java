import java.util.*;
import org.teavm.jso.JSExport;

public class App {
    static final Map<String,int[]> players=new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    static int minimum=16;

    public static void main(String[] args) {}

    static int number(String text,int min,int max,String label){
        try{
            int n=Integer.parseInt(text);
            if(n>=min && n<=max) return n;
        } catch(NumberFormatException ignored) {}
        throw new IllegalArgumentException(label+" must be a whole number from "+min+" to "+max+".");
    }

    @JSExport public static String limit(String text){
        try{ minimum=number(text,0,120,"Minimum age");return ""; }
        catch(IllegalArgumentException e){return e.getMessage();}
    }

    @JSExport public static String register(String name,String age,String points){
        name=name.trim();
        if(name.isEmpty())return "Enter a player name.";
        if(players.containsKey(name))return "That player already exists. Use a unique nickname.";
        try{
            int years=number(age,0,120,"Age");
            if(years<minimum)return "Registration requires age "+minimum+" or above.";
            players.put(name,new int[]{years,number(points,0,99999,"Points")});
            return "";
        }catch(IllegalArgumentException e){return e.getMessage();}
    }

    @JSExport public static String score(String name,String points){
        if(!players.containsKey(name))return "Player not found.";
        try{
            players.get(name)[1]=number(points,0,99999,"Points");
            return "";
        }catch(IllegalArgumentException e){return e.getMessage();}
    }
    @JSExport public static void remove(String name){players.remove(name);}

    // Competition ranking. Equal scores share a place and the next place skips ties.
    @JSExport public static String state(){
        TreeMap<Integer,List<String>> groups=new TreeMap<>(Collections.reverseOrder());
        for(String name:players.keySet()){
            int[] row=players.get(name);
            int key=row[0]<minimum ? -1 : row[1];
            groups.computeIfAbsent(key,k->new ArrayList<>()).add(name);
        }
        StringBuilder s=new StringBuilder(minimum+"\n");
        int rank=1;
        for(int key:groups.keySet()){
            for(String name:groups.get(key)){
                int[] p=players.get(name);
                s.append((key<0?0:rank)+"\t"+name+"\t"+p[0]+"\t"+p[1]+"\n");
            }
            rank+=groups.get(key).size();
        }
        return s.toString();
    }
    @JSExport public static void restore(String data){
        players.clear();
        minimum=0;
        String[] rows=data.split("\n");
        for(int i=1;i<rows.length;i++){
            String[] p=rows[i].split("\t");
            register(p[1],p[2],p[3]);
        }
        limit(rows[0]);
    }
}
