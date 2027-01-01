import static org.junit.Assert.*;
import org.junit.Test;

public class AppTest {
    @Test public void tiesAndReinstatement() {
        App.restore("16\n");
        assertFalse(App.register("Pat","15","11").isEmpty());
        App.register("Jo","19","20");
        App.register("Kai","21","20");
        App.register("Ali","24","10");
        assertTrue(App.state().contains("3\tAli"));
        App.limit("20");
        assertTrue(App.state().contains("0\tJo"));
        String prior=App.state();
        App.restore(prior);
        assertEquals(prior,App.state());
        App.limit("16");
        App.score("Ali","25");
        assertTrue(App.state().contains("1\tAli"));
    }
    @Test public void invalidInputsDoNotChangeScores() {
        App.restore("16\n");
        assertFalse(App.register("Pat","unknown","11").isEmpty());
        App.register("Pat","16","11");
        assertFalse(App.register("pat","18","22").isEmpty());
        assertFalse(App.score("Pat","-1").isEmpty());
        assertTrue(App.state().contains("Pat\t16\t11"));
    }
}
